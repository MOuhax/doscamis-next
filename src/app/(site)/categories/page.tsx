import { Metadata } from "next";
import CategoryCard from "@/components/Category/CategoryCard";
import { prisma } from "@/lib/prismaDB";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop by Category | 2TSKits",
  description: "Browse every 2TSKits collection and find your next kit.",
};

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      slug: true,
      image: true,
      img: true,
      description: true,
      _count: {
        select: { products: true },
      },
    },
  });

  const totalProducts = categories.reduce(
    (total, category) => total + category._count.products,
    0
  );

  return (
    <main className="py-10 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
        <header className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-coral">
              All collections
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Shop by category
            </h1>
            <p className="mt-4 text-base leading-7 text-slate">
              Explore every collection and find the styles made for you.
            </p>
          </div>

          <div className="flex gap-6 rounded-xl border border-gray-3 bg-gray-1 px-5 py-3">
            <div>
              <p className="font-display text-xl font-bold text-ink">{categories.length}</p>
              <p className="text-xs text-slate">Categories</p>
            </div>
            <div className="w-px bg-gray-3" aria-hidden="true" />
            <div>
              <p className="font-display text-xl font-bold text-ink">{totalProducts}</p>
              <p className="text-xs text-slate">Products</p>
            </div>
          </div>
        </header>

        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-4 bg-gray-1 px-6 py-20 text-center">
            <h2 className="text-xl font-semibold text-ink">No categories yet</h2>
            <p className="mt-2 text-sm text-slate">
              Collections will appear here as soon as they are added.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
