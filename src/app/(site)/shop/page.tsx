import { isKidsProduct } from "@/utils/kids";
import { shopCards } from "@/lib/productCard";
import { rankCollection, shopCollectionOrder } from "@/lib/merchandising";
import { getDemand } from "@/get-api-data/sales";
import { languages } from "@/i18n/routes";
import { messages } from "@/i18n/messages";
import { Metadata } from "next";
import { prisma } from "@/lib/prismaDB";
import ShopContent from "@/components/Shop/ShopContent";
import { SITE_URL } from "@/lib/constants";
import { HIDE_FROM_LISTINGS_TAG } from "@/lib/listingVisibility";

// ISR: Revalidate every 60 seconds for fresh product data while maintaining edge caching
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Camisetas de fútbol de clubes y selecciones | DosCamis",
  description:
    "Descubre camisetas de LaLiga, la Premier League y tus selecciones favoritas, modelos retro, chándales y equipaciones infantiles. Envío y personalización gratis.",
  alternates: {
    canonical: `${SITE_URL}/shop`,
    languages: languages(`${SITE_URL}/shop`),
  },
  openGraph: {
    title: "Camisetas de fútbol de clubes y selecciones | DosCamis",
    description: "Encuentra la camiseta de tu club o selección por temporada, talla y tipo de equipación.",
    url: `${SITE_URL}/shop`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
  twitter: {
    card: "summary_large_image",
    title: "Camisetas de fútbol | DosCamis",
    description: "Explora todas las camisetas de fútbol disponibles en DosCamis.",
  },
};

// Filters in the query string (?category=, ?squadra=, ?sort=) are applied in the browser,
// so the page stays cacheable instead of rendering on every request
export default async function ShopPage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = (await params).locale === "en" ? "en" : "es";
  const copy = messages[locale];
  const [rawProducts, categories, demand] = await Promise.all([
    prisma.product.findMany({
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
          take: 1,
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
    }),
    prisma.category.findMany({
      orderBy: { updatedAt: "desc" },
      select: { slug: true, title: true },
    }),
    getDemand(),
  ]);
  const now = Date.now();
  const ranked = [
    ...rankCollection(rawProducts.filter(product => !isKidsProduct(product)), demand, now, locale === "es"),
    ...rankCollection(rawProducts.filter(isKidsProduct), demand, now, locale === "es"),
  ];
  const products = shopCards(ranked.map(({ _count, ...product }) => ({
    ...product,
    reviews: _count.reviews,
    price: Number(product.price),
    discountedPrice: product.discountedPrice?.toNumber() ?? null,
  })));

  const collectionOrder = shopCollectionOrder(ranked, demand, now, locale === "es");

  return (
    <section className="py-3 font-product lg:py-8">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
        <h1 className="mb-2 font-display text-2xl lg:mb-5 font-bold tracking-tight text-ink sm:text-3xl">
          {copy.footballShirts}
        </h1>
        <ShopContent initialProducts={products} categories={categories} collectionOrder={collectionOrder} />
      </div>
    </section>
  );
}
