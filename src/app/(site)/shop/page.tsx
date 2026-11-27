import { Metadata } from "next";
import { prisma } from "@/lib/prismaDB";
import ShopContent from "@/components/Shop/ShopContent";
import { SITE_URL } from "@/lib/constants";
import { HIDE_FROM_LISTINGS_TAG } from "@/lib/listingVisibility";

// ISR: Revalidate every 60 seconds for fresh product data while maintaining edge caching
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Maglie da Calcio: Tutte le Squadre e Nazionali | 2TSKits",
  description:
    "Tutte le maglie da calcio di 2TSKits: Serie A, Premier League, nazionali, retro, tute e completini bambino. Prezzi accessibili e spedizione gratuita in Italia.",
  alternates: {
    canonical: `${SITE_URL}/shop`,
  },
  openGraph: {
    title: "Maglie da Calcio: Tutte le Squadre e Nazionali | 2TSKits",
    description:
      "Oltre 1000 maglie da calcio disponibili. Trova la maglia della tua squadra del cuore.",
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
export default async function ShopPage() {
  // Fetch products directly (bypassing cache). The client applies the curated
  // shop order, while this keeps the unmodified result useful as a recent-first fallback.
  const rawProducts = await prisma.product.findMany({
    where: { isActive: true, NOT: { tags: { has: HIDE_FROM_LISTINGS_TAG } } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      shortDescription: true,
      price: true,
      discountedPrice: true,
      slug: true,
      quantity: true,
      createdAt: true,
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
    },
  });

  const products = rawProducts.map(({ _count, ...item }) => ({
    ...item,
    reviews: _count.reviews,
    price: Number(item.price),
    discountedPrice: item.discountedPrice ? Number(item.discountedPrice) : null,
    tags: item.tags ?? [],
  }));

  // Fetch categories directly
  const categories = await prisma.category.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <section className="py-6 font-product lg:py-10">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
        <h1 className="mb-6 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Maglie da calcio
        </h1>
        <ShopContent
          initialProducts={products}
          categories={categories}
        />
      </div>
    </section>
  );
}
