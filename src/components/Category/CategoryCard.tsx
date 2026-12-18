import { messages, type Locale } from "@/i18n/messages";
import { englishTitle } from "@/i18n/catalogue";
import Image from "next/image";
import { Link } from "@/i18n/client";

type Props = {
  category: {
    id: number;
    title: string;
    slug: string;
    image: string | null;
    img: string | null;
    description: string | null;
    _count: {
      products: number;
    };
  };
};

const cleanText = (value: string | null) =>
  value
    ?.replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export default function CategoryCard({ category, locale = "it" }: Props & { locale?: Locale }) {
  const copy = messages[locale];
  const categoryImage = category.image || category.img;
  const description = locale === "en" ? null : cleanText(category.description);
  const productLabel = category._count.products === 1 ? copy.productAlt : copy.productsAlt;

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="group flex min-h-full flex-col overflow-hidden rounded-2xl border border-gray-3 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-electric/30 hover:shadow-3"
    >
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-mist p-7">
        <div
          className="absolute inset-0 bg-gradient-to-br from-electric/0 via-transparent to-coral/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          aria-hidden="true"
        />
        {categoryImage ? (
          <Image
            src={categoryImage}
            alt={locale === "en" ? englishTitle(category.title) : category.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-7 transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="font-display text-5xl font-bold text-electric/20">
            {category.title.charAt(0).toUpperCase()}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-lg font-bold leading-6 text-ink transition-colors group-hover:text-electric">
            {locale === "en" ? englishTitle(category.title) : category.title}
          </h2>
          <span className="shrink-0 rounded-full bg-gray-2 px-2.5 py-1 text-xs font-semibold text-slate">
            {category._count.products}
          </span>
        </div>

        {description && description.toLowerCase() !== category.title.toLowerCase() && (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate">
            {description}
          </p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-4 text-sm font-semibold text-electric">
          <span>
            {copy.view} {category._count.products} {productLabel}
          </span>
          <svg
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </div>
      </div>
    </Link>
  );
}
