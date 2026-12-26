import { productCard } from "@/lib/productCard";
import { compareNewestFirst } from "@/lib/shopOrder";
import { languages } from "@/i18n/routes";
import { messages } from "@/i18n/messages";
import { Metadata } from "next";
import { prisma } from "@/lib/prismaDB";
import ShopContent from "@/components/Shop/ShopContent";
import { SITE_URL } from "@/lib/constants";
import { isKidsProduct, KIDS_CATEGORY_SLUG } from "@/utils/kids";
import { HIDE_FROM_LISTINGS_TAG } from "@/lib/listingVisibility";

// ISR: Revalidate every 60 seconds for fresh product data while maintaining edge caching
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Maglie da Calcio: Tutte le Squadre e Nazionali | 2TSKits",
  description:
    "Tutte le maglie da calcio di 2TSKits: Serie A, Premier League, nazionali, retro, tute e completini bambino. Prezzi accessibili e spedizione gratuita in Italia.",
  alternates: {
    canonical: `${SITE_URL}/shop`,
    languages: languages(`${SITE_URL}/shop`),
  },
  openGraph: {
    title: "Maglie da Calcio: Tutte le Squadre e Nazionali | 2TSKits",
    description: "Oltre 1000 maglie da calcio disponibili. Trova la maglia della tua squadra del cuore.",
    url: `${SITE_URL}/shop`,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
  twitter: {
    card: "summary_large_image",
    title: "Maglie da Calcio | 2TSKits",
    description: "Sfoglia tutte le maglie da calcio disponibili su 2TSKits.",
  },
};

// Filters in the query string (?category=, ?squadra=, ?sort=) are applied in the browser,
// so the page stays cacheable instead of rendering on every request
export default async function ShopPage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = (await params).locale === "en" ? "en" : "it";
  const copy = messages[locale];
  const rawProducts = await prisma.product.findMany({
    where: { isActive: true, NOT: { tags: { has: HIDE_FROM_LISTINGS_TAG } } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      price: true,
      discountedPrice: true,
      slug: true,
      quantity: true,
      createdAt: true,
      category: {
        select: {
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
        take: 2,
        select: { url: true },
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
    },
  });

  // Compute the curated rank once per revalidation. Keep the original input
  // order as the tie-breaker for price and popularity sorts.
  const ranks = new Map([...rawProducts].sort(compareNewestFirst).map((product, i) => [product.id, i]));
  const products = rawProducts.map((product) => ({
    ...productCard({
      ...product,
      reviews: product._count.reviews,
      price: Number(product.price),
      discountedPrice: product.discountedPrice === null ? null : Number(product.discountedPrice),
    }),
    // Youth shirts filed under a league join the kids collection, which the grid keeps separate
    categorySlug: isKidsProduct(product) ? KIDS_CATEGORY_SLUG : product.category?.slug ?? null,
    rank: ranks.get(product.id)!,
    sizes: [
      ...new Set(
        product.productVariants.map((v) => v.size).filter((size) => size && size.toLowerCase() !== "default"),
      ),
    ],
  }));

  const categories = await prisma.category.findMany({
    orderBy: { updatedAt: "desc" },
    select: { slug: true, title: true },
  });

  return (
    <section className="py-6 font-product lg:py-10">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
        <h1 className="mb-6 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {copy.footballShirts}
        </h1>
        <ShopContent initialProducts={products} categories={categories} />
      </div>
    </section>
  );
}
