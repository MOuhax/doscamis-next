import { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryContent from "@/components/Category/CategoryContent";
import { prisma } from "@/lib/prismaDB";
import CategorySchema from "@/components/SEO/CategorySchema";
import { SITE_URL } from "@/lib/constants";
import { sortBySeason } from "@/utils/season";

// ISR: Revalidate every 5 minutes - categories change less frequently
export const revalidate = 300;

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

  if (!category) return { title: "Categoria non trovata | 2TSKits" };

  const description =
    category.description?.replace(/<[^>]*>/g, "").trim() ||
    `Scopri tutti i prodotti della collezione ${category.title}. Kit calcio di alta qualità su 2TSKits.`;
  const canonicalUrl = `${SITE_URL}/categories/${slug}`;

  return {
    title: `${category.title} | Kit Calcio | 2TSKits`,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${category.title} | Kit Calcio | 2TSKits`,
      description,
      url: canonicalUrl,
      siteName: "2TSKits",
      type: "website",
      locale: "it_IT",
    },
    twitter: {
      card: "summary_large_image",
      title: `${category.title} | 2TSKits`,
      description,
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) notFound();

  // Newest season first, for both the grid and the ItemList schema Google reads
  const products = sortBySeason(category.products).map(({ _count, ...product }) => ({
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

  // Prepare products for schema
  const schemaProducts = products.map((p) => ({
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
        category={{ title: category.title, slug, description }}
        products={schemaProducts}
        siteUrl={SITE_URL}
      />
      <main className="py-10 lg:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
          <header className="mb-10 max-w-3xl">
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
    </>
  );
}
