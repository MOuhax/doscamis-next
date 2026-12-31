import { cache } from "react";
import { readCatalogue } from "@/lib/readCatalogue";
import { languages } from "@/i18n/routes";
import { collectionSeo, englishOffer } from "@/i18n/catalogue";
import { messages } from "@/i18n/messages";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryContent from "@/components/Category/CategoryContent";
import TeamLinks from "@/components/Category/TeamLinks";
import ProductLinks from "@/components/Category/ProductLinks";
import { prisma } from "@/lib/prismaDB";
import CategorySchema from "@/components/SEO/CategorySchema";
import { SITE_LOGO_URL, SITE_URL } from "@/lib/constants";
import { rankCollection } from "@/lib/merchandising";
import { getDemand } from "@/get-api-data/sales";
import { getCategorySeo, MIN_INDEXABLE_PRODUCTS } from "@/lib/categorySeo";
import { getTeams } from "@/lib/teams";
import { HIDE_FROM_LISTINGS_TAG, isListed } from "@/lib/listingVisibility";
import { isKidsProduct, KIDS_CATEGORY_SLUG } from "@/utils/kids";
import { SEASON_COLLECTION } from "@/utils/seasonCollection";
import { shopCollections, SPAIN_COLLECTION } from "@/utils/shopCollections";
import type { Prisma } from "@prisma/client";

// ISR: Revalidate every 5 minutes - categories change less frequently
export const revalidate = 300;

// An empty list opts the route into ISR: each page renders on its first visit and is then
// served from cache. Nothing is prebuilt, so deploys don't hammer the database.
export async function generateStaticParams() {
  return [];
}

type Props = {
  params: Promise<{ locale?: string; slug: string }>;
};

// Metadata and the grid share the same active products for this request.
const getCategory = cache((slug: string) => readCatalogue(() => loadCategory(slug)));

const productSelect = {
  id: true,
  title: true,
  shortDescription: true,
  price: true,
  discountedPrice: true,
  slug: true,
  quantity: true,
  createdAt: true,
  tags: true,
  category: {
    select: {
      title: true,
      slug: true,
    },
  },
  productVariants: {
    select: {
      image: true,
      color: true,
      size: true,
      isDefault: true,
    },
  },
  productImages: {
    take: 1,
    select: {
      url: true,
      alt: true,
      order: true,
    },
    orderBy: {
      order: "asc",
    },
  },
  _count: {
    select: {
      reviews: {
        where: { isApproved: true },
      },
    },
  },
} satisfies Prisma.ProductSelect;

async function loadCategory(slug: string) {
  // This collection spans leagues. Keep the original categories on the products.
  if (slug === SEASON_COLLECTION || slug === SPAIN_COLLECTION || slug === "nazionali" || slug === "italia") {
    const candidates = await prisma.product.findMany({
      where: {
        isActive: true, NOT: { tags: { has: HIDE_FROM_LISTINGS_TAG } },
        ...(slug === SEASON_COLLECTION && { title: { contains: "27" } }),
      },
      select: { id: true, slug: true, title: true, category: { select: { slug: true } } },
    });
    const ids = candidates
      .filter(p => shopCollections(p.title, p.slug, p.category?.slug).includes(slug))
      .map(product => product.id);
    const products = await prisma.product.findMany({
      where: { id: { in: ids }, isActive: true },
      select: productSelect,
      orderBy: { createdAt: "desc" },
    });
    const title = slug === SEASON_COLLECTION ? messages.es.seasonCollection :
      slug === SPAIN_COLLECTION ? messages.es.navSpain : slug === "italia" ? "Italia" : "Nazionali";
    return { slug, title, description: null, products };
  }

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        select: productSelect,
      },
    },
  });
  if (!category) return null;

  // Adult collections show adult shirts; kids kits have their own collection
  if (slug !== KIDS_CATEGORY_SLUG) {
    return { ...category, products: category.products.filter((product) => !isKidsProduct(product)) };
  }

  // Youth shirts filed under a league would otherwise be missing from every grid
  const elsewhere = await prisma.product.findMany({
    where: {
      isActive: true,
      NOT: { categoryId: category.id },
      OR: ["bambin", "kid", "youth", "infantil"].map((word) => ({ title: { contains: word, mode: "insensitive" as const } })),
    },
    orderBy: { createdAt: "desc" },
    select: productSelect,
  });
  return { ...category, products: [...category.products, ...elsewhere.filter(isKidsProduct)] };
}

function categoryCopy(category: { slug: string; title: string; description: string | null }, locale: "es" | "en") {
  if (category.slug === SPAIN_COLLECTION && locale === "en") {
    const intro = `Explore Spain home and away kits for adults and kids, goalkeeper shirts, retro designs and training gear. ${englishOffer}`;
    return { title: "Spain national team shirts", description: intro, intro };
  }
  if (category.slug === SEASON_COLLECTION) {
    const { seasonShirts, seasonIntro } = messages[locale];
    return { title: seasonShirts, description: seasonIntro, intro: seasonIntro };
  }
  return locale === "en" ? collectionSeo(category.title) : getCategorySeo(category.slug, category.title);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale: language } = await params;
  const locale = language === "en" ? "en" : "es";
  const category = await getCategory(slug);

  if (!category) return { title: locale === "en" ? "Category not found | DosCamis" : "Categoría no encontrada | DosCamis" };

  const seo = categoryCopy(category, locale);
  const { description } = seo;
  const baseUrl = `${SITE_URL}/categories/${slug}`;

  const canonicalUrl = languages(baseUrl)[locale];
  const featured = category.products.find(p => p.quantity > 0 && p.productImages[0]?.url);
  const image = new URL(featured?.productImages[0].url || SITE_LOGO_URL, SITE_URL).href;
  return {
    title: `${seo.title} | DosCamis`,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: languages(baseUrl),
    },
    // Empty or near-empty collections would be thin pages in the index
    ...(category.products.length < MIN_INDEXABLE_PRODUCTS && {
      robots: { index: false, follow: true },
    }),
    openGraph: {
      title: `${seo.title} | DosCamis`,
      description,
      url: canonicalUrl,
      images: [image],
      siteName: "DosCamis",
      type: "website",
      locale: locale === "en" ? "en_GB" : "es_ES",
    },
    twitter: {
      card: "summary",
      images: [image],
      title: `${seo.title} | DosCamis`,
      description,
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug, locale: language } = await params;
  const locale = language === "en" ? "en" : "es";
  const copy = messages[locale];
  const category = await getCategory(slug);

  if (!category) notFound();

  const products = category.products.map(({ _count, ...product }) => ({
    ...product,
    price: Number(product.price),
    discountedPrice: product.discountedPrice
      ? Number(product.discountedPrice)
      : null,
    reviews: _count.reviews,
  }));
  const seo = categoryCopy(category, locale);

  // Team pages for the clubs in this collection, so the league pages pass links to them
  const productIds = new Set(products.map((p) => p.id));
  const teams = (await getTeams())
    .map((team) => ({ ...team, count: team.productIds.filter((id) => productIds.has(id)).length }))
    .filter((team) => team.count > 0);

  // Hidden products drop out of the grid and schema but keep their plain link below
  const listedProducts = rankCollection(products.filter(isListed), await getDemand(), Date.now(), locale === "es" || slug === SPAIN_COLLECTION);

  // Structured data follows the grid's initial popularity order.
  const schemaProducts = listedProducts.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    price: p.price,
    discountedPrice: p.discountedPrice,
    quantity: p.quantity,
    productImages: p.productImages,
  }));

  return (
    <>
      <CategorySchema
        category={{ title: seo.title, slug, description: seo.description }}
        products={schemaProducts}
        siteUrl={locale === "en" ? SITE_URL + "/en" : SITE_URL} locale={locale}
      />
      <main className="py-3 lg:py-8">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
          <header className="mb-2 max-w-3xl lg:mb-5">
            <h1 className="font-display text-[22px] leading-tight font-bold tracking-tight text-ink sm:text-4xl">
              {seo.title}
            </h1>
          </header>

          <CategoryContent products={listedProducts} locale={locale} />

          {seo.intro && <p className="mt-6 max-w-3xl text-sm leading-6 text-slate sm:text-base">{seo.intro}</p>}

          <ProductLinks locale={locale} products={slug === SEASON_COLLECTION ? listedProducts : products} />

          {teams.length > 1 && <TeamLinks locale={locale} title={copy.shirtsByTeam} teams={teams} />}
        </div>
      </main>
    </>
  );
}
