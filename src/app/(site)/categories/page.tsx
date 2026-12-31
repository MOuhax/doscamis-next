import { languages } from "@/i18n/routes";
import { messages } from "@/i18n/messages";
import { Metadata } from "next";
import CategoryCard from "@/components/Category/CategoryCard";
import { Link } from "@/i18n/client";
import { getFeaturedCategories } from "@/get-api-data/featuredCategories";
import { SITE_URL } from "@/lib/constants";

// ISR: Revalidate every 5 minutes - categories change less frequently
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Categorías | Colecciones favoritas | DosCamis",
  description:
    "Explora las colecciones favoritas de DosCamis, desde camisetas de LaLiga hasta equipaciones infantiles y camisetas retro.",
  alternates: {
    canonical: `${SITE_URL}/categories`,
    languages: languages(`${SITE_URL}/categories`),
  },
  openGraph: {
    title: "Categorías | Colecciones favoritas | DosCamis",
    description:
      "Descubre las camisetas de LaLiga, las equipaciones infantiles y las camisetas retro más populares de DosCamis.",
    url: `${SITE_URL}/categories`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
};

export default async function CategoriesPage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = (await params).locale === "en" ? "en" : "es";
  const copy = messages[locale];
  const categories = await getFeaturedCategories();

  return (
    <main className="py-5 sm:py-8 lg:py-10">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-x-3 sm:mb-6">
          <h1 className="font-display text-[19px] min-[360px]:text-[22px] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
            {copy.popularCollections}
          </h1>
          <Link
            href="/shop"
            prefetch={false}
            className="inline-flex items-center gap-1.5 py-3 text-xs font-semibold text-ink underline-offset-4 hover:underline sm:text-sm"
          >
            {copy.seeAllShirts} <span aria-hidden="true">→</span>
          </Link>
        </header>

        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard locale={locale} key={category.slug} category={category} />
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
