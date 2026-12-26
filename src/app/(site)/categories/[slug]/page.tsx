import { cache } from "react";
import { readCatalogue } from "@/lib/readCatalogue";
import { productCard } from "@/lib/productCard";
import { languages } from "@/i18n/routes";
import { collectionSeo } from "@/i18n/catalogue";
import { messages } from "@/i18n/messages";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryContent from "@/components/Category/CategoryContent";
import TeamLinks from "@/components/Category/TeamLinks";
import ProductLinks from "@/components/Category/ProductLinks";
import { prisma } from "@/lib/prismaDB";
import CategorySchema from "@/components/SEO/CategorySchema";
import { SITE_URL } from "@/lib/constants";
import { sortBySeason } from "@/utils/season";
import { CATEGORY_PRIORITY_SLUGS, pinPriority } from "@/lib/categoryPriority";
import { getCategorySeo, MIN_INDEXABLE_PRODUCTS } from "@/lib/categorySeo";
import { getTeams } from "@/lib/teams";
import { isListed } from "@/lib/listingVisibility";
import { isKidsProduct, KIDS_CATEGORY_SLUG } from "@/utils/kids";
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
  updatedAt: true,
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
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isActive: true },
        // Note: Products were migrated with inverted timestamps, so use "asc" to show new season products first
        orderBy: { updatedAt: "asc" },
        select: productSelect,
      },
    },
  });
  if (!category) return null;

  // Adult collections show adult shirts; the kids version is one tap away on the product page
  if (slug !== KIDS_CATEGORY_SLUG) {
    return { ...category, products: category.products.filter((product) => !isKidsProduct(product)) };
  }

  // Youth shirts filed under a league would otherwise be missing from every grid
  const elsewhere = await prisma.product.findMany({
    where: {
      isActive: true,
      NOT: { categoryId: category.id },
      OR: ["bambin", "kid", "youth"].map((word) => ({ title: { contains: word, mode: "insensitive" as const } })),
    },
    orderBy: { updatedAt: "asc" },
    select: productSelect,
  });
  return { ...category, products: [...category.products, ...elsewhere.filter(isKidsProduct)] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale: language } = await params;
  const locale = language === "en" ? "en" : "it";
  const category = await getCategory(slug);

  if (!category) return { title: locale === "en" ? "Category not found | 2TSKits" : "Categoria non trovata | 2TSKits" };

  const seo = locale === "en" ? collectionSeo(category.title) : getCategorySeo(
    slug,
    category.title,
    category.description?.replace(/<[^>]*>/g, "").trim()
  );
  const { description } = seo;
  const italianUrl = `${SITE_URL}/categories/${slug}`;

  const canonicalUrl = languages(italianUrl)[locale];
  return {
    title: `${seo.title} | 2TSKits`,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: languages(italianUrl),
    },
    // Empty or near-empty collections would be thin pages in the index
    ...(category.products.length < MIN_INDEXABLE_PRODUCTS && {
      robots: { index: false, follow: true },
    }),
    openGraph: {
      title: `${seo.title} | 2TSKits`,
      description,
      url: canonicalUrl,
      siteName: "2TSKits",
      type: "website",
      locale: locale === "en" ? "en_GB" : "it_IT",
    },
    twitter: {
      card: "summary_large_image",
      title: `${seo.title} | 2TSKits`,
      description,
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug, locale: language } = await params;
  const locale = language === "en" ? "en" : "it";
  const copy = messages[locale];
  const category = await getCategory(slug);

  if (!category) notFound();

  // Best sellers pinned first, then newest season, for both the grid and the ItemList schema Google reads
  const products = pinPriority(sortBySeason(category.products), CATEGORY_PRIORITY_SLUGS[slug]).map(({ _count, ...product }) => ({
    ...product,
    price: Number(product.price),
    discountedPrice: product.discountedPrice
      ? Number(product.discountedPrice)
      : null,
    reviews: _count.reviews,
  }));
  const seo = locale === "en" ? collectionSeo(category.title) : getCategorySeo(
    slug,
    category.title,
    category.description?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
  );

  // Team pages for the clubs in this collection, so the league pages pass links to them
  const productIds = new Set(products.map((p) => p.id));
  const teams = (await getTeams())
    .map((team) => ({ ...team, count: team.productIds.filter((id) => productIds.has(id)).length }))
    .filter((team) => team.count > 0);

  // Hidden products drop out of the grid and schema but keep their plain link below
  const listedProducts = products.filter(isListed);

  // Prepare products for schema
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
      <main className="py-6 lg:py-10">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
          <header className="mb-10 max-w-3xl">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {seo.title}
            </h1>
            {seo.intro && (
              <p className="mt-4 text-base leading-7 text-slate sm:text-lg">
                {seo.intro}
              </p>
            )}
          </header>

          <CategoryContent products={listedProducts.map(productCard)} />

          <ProductLinks locale={locale} products={products} />

          {teams.length > 1 && <TeamLinks locale={locale} title={copy.shirtsByTeam} teams={teams} />}
        </div>
      </main>
    </>
  );
}
