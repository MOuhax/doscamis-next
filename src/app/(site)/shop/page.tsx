import { Metadata } from "next";
import { prisma } from "@/lib/prismaDB";
import ShopContent from "@/components/Shop/ShopContent";

// Force dynamic rendering to bypass cache
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop | Browse All Products",
  description: "Browse our collection of products. Find the best deals and latest arrivals.",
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

  // Fetch products directly (bypassing cache)
  // Note: Products were migrated with inverted timestamps, so use "asc" to show new season products first
  const rawProducts = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { updatedAt: "asc" },
    select: {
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
