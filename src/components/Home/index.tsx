import { messages, type Locale } from "@/i18n/messages";
import { getHomepageCollections } from "@/get-api-data/product";
import { englishTitle, spanishTitle } from "@/i18n/catalogue";
import Image from "next/image";
import { Link } from "@/i18n/client";
import HomeProductCard from "./HomeProductCard";
import GuaranteeBanner from "./GuaranteeBanner";
import HomeSearch from "./HomeSearch";
import OfferBanner from "./OfferBanner";
import WinterPoster from "./WinterPoster";
import { SEASON_COLLECTION } from "@/utils/seasonCollection";

export default async function Home({ locale = "es" }: { locale?: Locale }) {
  const copy = messages[locale];
  const { clubs, collections } = await getHomepageCollections(locale === "es");
  // Keep the original poster after the kids' kits, even when new arrivals are empty.
  const special = collections.findIndex(collection => collection.slug === "special-edition");
  const split = locale === "es" || special < 0 ? Math.min(5, collections.length) : special;
  const firstCollections = collections.slice(0, split);
  const [featuredCollection, ...lastCollections] = collections.slice(split);
  const shortcuts = locale === "es" ? [
    [SEASON_COLLECTION, copy.seasonCollection], ["la-liga", "LaLiga"], ["espana", copy.navSpain],
    ["completini-bambino", copy.kids], ["retro", "Retro"], ["nazionali", copy.homeCollections.nazionali],
  ] : [
    ["serie-a", "Serie A"],
    ["retro", "Retro"], ["completini-bambino", copy.kids],
    [SEASON_COLLECTION, copy.seasonCollection], ["nazionali", copy.homeCollections.nazionali],
  ];

  return (
    <main className="bg-white pt-[70px] font-product text-ink">
      <div className="mx-auto w-full max-w-7xl px-4 pb-6 sm:px-8 xl:px-6">
        <h1 className="sr-only">{copy.homeHeading}</h1>
        <OfferBanner locale={locale} />
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-8">
          <HomeSearch />
          <nav
            aria-label={copy.shirtsByTeam}
            className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:justify-between sm:px-0 lg:flex-1"
          >
            {clubs.map(club => (
              <Link key={club.href} href={club.href} prefetch={false}
                className="group flex min-w-[64px] shrink-0 snap-start flex-col items-center gap-1.5 py-0.5 text-center text-[11px] font-semibold leading-tight">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-[#e3e7ec] transition-colors group-hover:border-ink">
                  <Image unoptimized src={club.logo} width={34} height={34} className="h-[34px] w-[34px] object-contain" alt="" />
                </span>
                <span className="whitespace-nowrap">{locale === "en" ? englishTitle(club.name) : spanishTitle(club.name)}</span>
              </Link>
            ))}
          </nav>
        </div>
        <nav aria-label={copy.collections} className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 py-3 text-[13px] font-semibold [scrollbar-width:none] sm:mx-0 sm:px-0 lg:justify-center lg:py-4">
          {shortcuts.map(([slug, name]) => (
            <Link key={slug} href={`/categories/${slug}`} prefetch={false}
              className="shrink-0 snap-start rounded-full bg-[#f2f4f7] px-4 py-2.5 transition-colors hover:bg-gray-3">
              {name}
            </Link>
          ))}
          <Link href="/shop" className="shrink-0 rounded-full bg-ink px-4 py-2.5 text-white">{copy.seeAllShirts} →</Link>
        </nav>
        {firstCollections.map((collection, index) => (
          <ProductCollection locale={locale} key={collection.slug} collection={collection} first={index === 0} />
        ))}
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pb-6 sm:px-8 xl:px-6">
        <div className={featuredCollection ? "md:grid md:grid-cols-[42%_1fr] md:items-center md:gap-6 lg:gap-10" : ""}>
          {locale === "es" ? <WinterPoster locale={locale} /> : (
            <Link href="/shop" className="mx-auto block w-full max-w-[30rem] overflow-hidden rounded-xl">
              <Image
                src="/home/2tskits winter sale en.jpg"
                alt={`${copy.christmasSpecial3For25For37For4} · ${copy.freeKeyringFeaturingYourTeam}`}
                width={1122}
                height={1402}
                sizes="(max-width: 512px) calc(100vw - 32px), (max-width: 767px) 480px, (max-width: 1199px) 40vw, 480px"
                className="h-auto w-full"
              />
            </Link>
          )}
          {featuredCollection && <ProductCollection collection={featuredCollection} locale={locale} besidePoster />}
        </div>
        {lastCollections.slice(0, 1).map(collection => (
          <ProductCollection locale={locale} key={collection.slug} collection={collection} />
        ))}
      </div>

      <GuaranteeBanner locale={locale} />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 xl:px-6">
        {lastCollections.slice(1).map((collection) => (
          <ProductCollection locale={locale} key={collection.slug} collection={collection} />
        ))}
      </div>

      {locale === "es" && (
        <section aria-label={copy.customerServices} className="mx-auto grid max-w-7xl gap-4 px-4 py-8 md:grid-cols-3">
          {[
            { label: copy.label247Support, detail: copy.contactUs, href: "/contact" },
            { label: copy.shopSecurely, detail: copy.payments, href: "/faq#pagamenti" },
            { label: copy.fastDelivery, detail: copy.shippingPolicy, href: "/politica-di-spedizione" },
          ].map(({ label, detail, href }) => (
            <Link key={href} href={href} className="rounded-xl bg-[#f2f4f7] px-6 py-7">
              <h2 className="text-xl font-black uppercase">{label}</h2>
              <span className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">{detail} →</span>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}

type Collection = Awaited<ReturnType<typeof getHomepageCollections>>["collections"][number];

function ProductCollection({ collection, locale, first = false, besidePoster = false }: {
  collection: Collection;
  locale: Locale;
  first?: boolean;
  besidePoster?: boolean;
}) {
  const copy = messages[locale];
  const title = collection.slug === "espana" ? copy.navSpain
    : collection.slug === "premier-league" ? "Premier League"
    : collection.slug === "altri-campionati" ? copy.otherLeagues
    : collection.slug === "completi-lunghi" ? copy.tracksuits
    : copy.homeCollections[collection.slug];
  const more = collection.slug === SEASON_COLLECTION ? copy.seasonCollection : copy.viewAll;
  const href = collection.slug === "popular" ? "/shop" : `/categories/${collection.slug}`;
  return (
    <section className={besidePoster ? "min-w-0 pt-4 sm:pt-8 md:pt-0" : "pt-4 sm:pt-8"} aria-labelledby={`collection-${collection.slug}`}>
      <div className="mb-2 flex items-center justify-between gap-2 sm:mb-4">
        <h2 id={`collection-${collection.slug}`} className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
        <Link href={href} aria-label={`${title} · ${more}`} className="py-2 text-xs font-semibold hover:underline sm:text-sm">
          {more} <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div
        className={`-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:px-0 ${besidePoster ? "" : "lg:grid-cols-6"}`}
        aria-label={`${title} ${copy.productsAlt}`}
      >
        {collection.products.map((product, index) => (
          <div key={product.id} className="w-[45%] shrink-0 snap-start sm:w-auto">
            <HomeProductCard product={product} shelf={collection.slug} index={index} priority={first && index < 2} />
          </div>
        ))}
      </div>
    </section>
  );
}
