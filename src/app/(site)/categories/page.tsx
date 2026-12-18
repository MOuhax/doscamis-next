import { languages } from "@/i18n/routes";
import { messages } from "@/i18n/messages";
import { Metadata } from "next";
import CategoryCard from "@/components/Category/CategoryCard";
import { prisma } from "@/lib/prismaDB";
import { SITE_URL } from "@/lib/constants";

// ISR: Revalidate every 5 minutes - categories change less frequently
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Categorie | Tutte le Collezioni | 2TSKits",
  description:
    "Esplora tutte le collezioni 2TSKits. Kit calcio per squadra, campionato e stile. Trova la maglia perfetta per te.",
  alternates: {
    canonical: `${SITE_URL}/categories`,
    languages: languages(`${SITE_URL}/categories`),
  },
  openGraph: {
    title: "Categorie | Tutte le Collezioni | 2TSKits",
    description:
      "Sfoglia tutte le categorie di kit calcio disponibili su 2TSKits.",
    url: `${SITE_URL}/categories`,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
};

export default async function CategoriesPage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = (await params).locale === "en" ? "en" : "it";
  const copy = messages[locale];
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
    <main className="py-6 lg:py-10">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
        <header className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-coral">
              {copy.allCollections}
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {copy.browseByCategory}
            </h1>
            <p className="mt-4 text-base leading-7 text-slate">
              {copy.exploreEveryCollectionAndFindYourStyle}
            </p>
          </div>

          <div className="flex gap-6 rounded-xl border border-gray-3 bg-gray-1 px-5 py-3">
            <div>
              <p className="font-display text-xl font-bold text-ink">{categories.length}</p>
              <p className="text-xs text-slate">{copy.categories}</p>
            </div>
            <div className="w-px bg-gray-3" aria-hidden="true" />
            <div>
              <p className="font-display text-xl font-bold text-ink">{totalProducts}</p>
              <p className="text-xs text-slate">{copy.products}</p>
            </div>
          </div>
        </header>

        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard locale={locale} key={category.id} category={category} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-4 bg-gray-1 px-6 py-20 text-center">
            <h2 className="text-xl font-semibold text-ink">{copy.noCategories}</h2>
            <p className="mt-2 text-sm text-slate">
              {copy.newCollectionsWillAppearHere}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
