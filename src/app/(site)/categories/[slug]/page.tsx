import { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryContent from "@/components/Category/CategoryContent";
import { prisma } from "@/lib/prismaDB";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getCategory(slug: string) {
  return prisma.category.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isActive: true },
        // Note: Products were migrated with inverted timestamps, so use "asc" to show new season products first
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
      },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({
    where: { slug },
    select: { title: true, description: true },
  });

  if (!category) return { title: "Categoria non trovata" };

  return {
    title: `${category.title} | 2TSKits`,
    description:
      category.description || `Scopri tutti i prodotti della collezione ${category.title}.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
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
  const description = category.description
    ?.replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return (
    <main className="py-10 lg:py-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
        <header className="mb-10 max-w-3xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-coral">
            Collezione
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {category.title}
          </h1>
          {description && description.toLowerCase() !== category.title.toLowerCase() && (
            <p className="mt-4 text-base leading-7 text-slate sm:text-lg">
              {description}
            </p>
          )}
        </header>

        <CategoryContent products={products} />
      </div>
    </main>
  );
}
