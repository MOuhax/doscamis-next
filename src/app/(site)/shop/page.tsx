import { Metadata } from "next";
import { prisma } from "@/lib/prismaDB";
import ShopContent from "@/components/Shop/ShopContent";

// Force dynamic rendering to bypass cache
export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://2tskitsofficial.com";

export const metadata: Metadata = {
  title: "Shop | Tutti i Kit Calcio | 2TSKits",
  description:
    "Sfoglia la nostra collezione completa di kit calcio. Maglie delle migliori squadre a prezzi accessibili con spedizione gratuita in Italia.",
  alternates: {
    canonical: `${SITE_URL}/shop`,
  },
  openGraph: {
    title: "Shop | Tutti i Kit Calcio | 2TSKits",
    description:
      "Oltre 1000 kit calcio disponibili. Trova la maglia della tua squadra del cuore.",
    url: `${SITE_URL}/shop`,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shop | 2TSKits",
    description: "Sfoglia tutti i kit calcio disponibili su 2TSKits.",
  },
};

type SearchParams = {
  category?: string;
  sort?: string;
  page?: string;
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  // Fetch products directly (bypassing cache). The client applies the curated
  // shop order, while this keeps the unmodified result useful as a recent-first fallback.
  const rawProducts = await prisma.product.findMany({
    where: { isActive: true },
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

  // Extract all unique tags from products for filtering
  const allTags = Array.from(
    new Set(products.flatMap((p) => p.tags))
  ).sort();

  // Fetch categories directly
  const categories = await prisma.category.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <section className="py-6 font-product lg:py-10">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
        <ShopContent
          initialProducts={products}
          categories={categories}
          allTags={allTags}
          searchParams={params}
        />
      </div>
    </section>
  );
}
