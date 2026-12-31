import Image from "next/image";
import type { FeaturedCategory } from "@/get-api-data/featuredCategories";
import { Link } from "@/i18n/client";
import { messages, type Locale } from "@/i18n/messages";

const backgrounds: Record<FeaturedCategory["slug"], string> = {
  "serie-a": "#d9dfe8",
  retro: "#f3dcc8",
  "completini-bambino": "#cedff9",
  "la-liga": "#e1daf6",
  espana: "#ffe2c0",
  "premier-league": "#f6d6d8",
  nazionali: "#cce6f4",
  "special-edition": "#d0ebe5",
  "2tskits-x-stussy": "#fae9b9",
};

export default function CategoryCard({ category, locale }: { category: FeaturedCategory; locale: Locale }) {
  const copy = messages[locale];
  const { slug, count, image } = category;
  const titles = {
    ...copy.homeCollections,
    espana: copy.navSpain,
    "premier-league": "Premier League",
    "2tskits-x-stussy": "2TSKits x Stüssy",
  };

  return (
    <Link
      href={`/categories/${slug}`}
      prefetch={false}
      className="group @container relative isolate flex flex-col overflow-hidden rounded-xl text-ink outline-offset-4 focus-visible:outline-2 sm:rounded-2xl"
      style={{ backgroundColor: backgrounds[slug] }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_40%,#ffffff70,transparent_58%),linear-gradient(155deg,transparent_10%,#ffffff90_95%)]"
      >
        <div className="absolute -top-1/4 right-[9%] h-[130%] w-[26%] skew-x-[-24deg] border-l-[10px] border-white/30 bg-white/25 bg-clip-content pl-2" />
      </div>
      <div className="relative mx-2 mt-3 aspect-[6/5] @3xs:mx-4 @3xs:mt-5">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 1280px) 280px, (min-width: 768px) 24vw, 45vw"
            className="object-contain mix-blend-multiply motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
          />
        ) : (
          <svg aria-hidden="true" className="mx-auto h-full w-2/3 text-ink/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round">
            <path d="M8 3a4 4 0 0 0 8 0l6 3-2 5-3-1v11H7V10l-3 1-2-5z" />
          </svg>
        )}
      </div>
      <div className="mt-auto grid grid-cols-[1fr_auto] items-center gap-x-1 px-3 pt-3 pb-2 @min-[220px]:p-4 @3xs:p-5">
        <h2 className="col-span-2 @min-[220px]:col-span-1 font-display text-[15px] @max-[150px]:text-[13px] font-bold leading-tight tracking-tight @min-[220px]:text-lg @3xs:text-xl">
          {titles[slug]}
        </h2>
        <p className="col-start-1 text-xs text-slate @min-[220px]:mt-1 @min-[220px]:text-sm">
          {count} {count === 1 ? copy.productAlt : copy.productsAlt}
        </p>
        <span className="col-start-2 grid size-6 place-items-center rounded-full bg-white transition-colors group-hover:bg-ink group-hover:text-white @min-[220px]:row-span-2 @min-[220px]:row-start-1 @min-[220px]:size-8 @3xs:size-10">
          <svg aria-hidden="true" className="size-4 @3xs:size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
