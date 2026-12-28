import { messages, type Locale } from "@/i18n/messages";
import { getHomepageCollections } from "@/get-api-data/product";
import { englishTitle } from "@/i18n/catalogue";
import Image from "next/image";
import { Link } from "@/i18n/client";
import HomeProductCard from "./HomeProductCard";
import HomeSearch from "./HomeSearch";
import OfferBanner from "./OfferBanner";
import { SEASON_COLLECTION } from "@/utils/seasonCollection";

const reviewScreenshots = [
  "/home/2tskits review screenshot01.webp",
  "/home/2tskits review screenshot02.webp",
  "/home/2tskits review screenshot03.webp",
  "/home/2tskits review screenshot04.webp",
  "/home/2tskits review screenshot05.webp",
  "/home/2tskits review screenshot06.webp",
];

export default async function Home({ locale = "it" }: { locale?: Locale }) {
  const copy = messages[locale];
  const serviceBanners = [
    { src: "/home/2tskitsofficial client01.png", alt: copy.label247Support },
    { src: "/home/2tskitsofficial client02.webp", alt: copy.shopSecurely },
    { src: "/home/2tskitsofficial client03.png", alt: copy.fastDelivery },
  ];
  const { clubs, collections } = await getHomepageCollections();
  // Keep the original poster after the kids' kits, even when new arrivals are empty.
  const special = collections.findIndex(collection => collection.slug === "special-edition");
  const split = special < 0 ? Math.min(5, collections.length) : special;
  const firstCollections = collections.slice(0, split);
  const [featuredCollection, ...lastCollections] = collections.slice(split);
  const shortcuts = [
    ["serie-a", "Serie A"], ["retro", "Retro"], ["completini-bambino", copy.kids],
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
              <Link key={club.slug} href={`/squadre/${club.slug}`} prefetch={false}
                className="group flex w-[60px] shrink-0 snap-start flex-col items-center gap-1.5 py-0.5 text-center text-[11px] font-semibold leading-tight">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-[#e3e7ec] transition-colors group-hover:border-ink">
                  <Image unoptimized src={club.logo} width={34} height={34} className="h-[34px] w-[34px] object-contain" alt="" />
                </span>
                <span className="whitespace-nowrap">{locale === "en" ? englishTitle(club.name) : club.name}</span>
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
          <Link href="/shop" className="mx-auto block w-full max-w-[30rem] overflow-hidden rounded-xl">
            <Image
              src={locale === "it" ? "/home/2tskits saldi invernali.jpg" : "/home/2tskits winter sale en.jpg"}
              alt={`${copy.christmasSpecial3For25For37For4} · ${copy.freeKeyringFeaturingYourTeam}`}
              width={1122}
              height={1402}
              sizes="(max-width: 512px) calc(100vw - 32px), (max-width: 767px) 480px, (max-width: 1199px) 40vw, 480px"
              className="h-auto w-full"
            />
          </Link>
          {featuredCollection && <ProductCollection collection={featuredCollection} locale={locale} besidePoster />}
        </div>
        {lastCollections.slice(0, 1).map(collection => (
          <ProductCollection locale={locale} key={collection.slug} collection={collection} />
        ))}
      </div>

      {locale === "it" && (
        <CampaignBanner
          src="/home/2tskitsofficial banner 3.webp"
          alt={copy.secureShoppingWithAMoneyBackGuarantee}
          width={1536}
          height={1112}
        />
      )}

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 xl:px-6">
        {lastCollections.slice(1).map((collection) => (
          <ProductCollection locale={locale} key={collection.slug} collection={collection} />
        ))}
      </div>

      <TrustpilotSection locale={locale} />

      {locale === "it" && (
        <>
          <section
            className="border-t border-[#e5e7eb] py-10 font-product"
            aria-labelledby="instagram-reviews-title"
          >
            <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-6">
              {/* Section header with lines */}
              <div className="mb-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-[#e5e7eb]" />
                <h2
                  id="instagram-reviews-title"
                  className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#000]"
                >
                  {copy.instagramReviews}
                </h2>
                <div className="h-px flex-1 bg-[#e5e7eb]" />
              </div>
              <div
                className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-2.5 sm:overflow-visible sm:pb-0 lg:grid-cols-6"
                aria-label={copy.scrollThroughInstagramReviews}
              >
                {reviewScreenshots.map((src, index) => (
                  <div
                    key={src}
                    className="relative aspect-[0.51] w-[72%] shrink-0 snap-start overflow-hidden bg-[#f5f5f5] sm:w-auto"
                  >
                    <Image
                      src={src}
                      alt={`Recensione Instagram cliente ${index + 1}`}
                      fill
                      sizes="(max-width: 639px) 45vw, (max-width: 1023px) 30vw, 15vw"
                      className="object-cover object-top"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-[#fff] py-8" aria-label={copy.customerServices}>
            <div className="mx-auto grid w-full max-w-[1536px] grid-cols-1 gap-4 px-4 sm:px-8 md:grid-cols-2 xl:px-0">
              {serviceBanners.map((banner, index) => (
                <div
                  key={banner.src}
                  className={`overflow-hidden bg-white ${index === 2 ? "md:col-span-2" : ""}`}
                >
                  <Image
                    src={banner.src}
                    alt={banner.alt}
                    width={2560}
                    height={856}
                    sizes={
                      index === 2 ? "(max-width: 1536px) 100vw, 1536px" : "(max-width: 767px) 100vw, 768px"
                    }
                    className="h-auto w-full"
                  />
                </div>
              ))}
            </div>
          </section>
        </>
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
  const title = copy.homeCollections[collection.slug];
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

function CampaignBanner({
  src,
  alt,
  width,
  height,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
}) {
  return (
    <section className="mx-auto w-full max-w-[1536px] py-3">
      <Link href="/shop">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          // Below the fold: load on scroll, resized and converted by next/image
          sizes="(max-width: 1536px) 100vw, 1536px"
          className="h-auto w-full"
        />
      </Link>
    </section>
  );
}

export function TrustpilotSection({ locale = "it" }: { locale?: Locale }) {
  const copy = messages[locale];
  const trustpilotReviews = [
    {
      name: "Fortunato Zappalà",
      title: copy.mySecondOrder,
      text: copy.excellentQualityAndOnTimeDeliveryTheAtte,
    },
    { name: "Claudio", title: copy.highlyRecommended, text: copy.customerServiceIsAlwaysAvailableAndThePr },
    { name: "Raffaele Genovese", title: copy.veryHappy, text: copy.everythingArrivedOnTimeGreatQualityAndQu },
  ];

  return (
    <section
      className="border-y border-[#e5e7eb] bg-white py-10 font-product"
      aria-labelledby="trustpilot-title"
    >
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-8">
        <div className="text-center">
          <p className="text-[13px] text-[#475467]">{copy.label2TSKitsIsRated}</p>
          <h2 id="trustpilot-title" className="mt-1 text-[28px] font-bold text-[#000] sm:text-[32px]">
            {copy.excellent}
          </h2>
          <p className="mt-1.5 text-[12px] text-[#98a2b3]">{copy.basedOn547Reviews}</p>
          <div className="mt-3 flex justify-center gap-0.5" aria-label={copy.label5StarsOnTrustpilot}>
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className="flex h-7 w-7 items-center justify-center bg-[#00b67a] text-[16px] text-white"
              >
                ★
              </span>
            ))}
          </div>
          <p className="mt-2 text-[13px] font-semibold text-[#000]">
            <span className="text-[#00b67a]">★</span> Trustpilot
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {trustpilotReviews.map((review) => (
            <article key={review.name} className="border-t border-[#e5e7eb] pt-4">
              <div className="text-[12px] tracking-wide text-[#00b67a]">★★★★★</div>
              <h3 className="mt-2 text-[13px] font-bold text-[#000]">{review.title}</h3>
              <p className="mt-1.5 text-[12px] leading-[1.6] text-[#475467]">{review.text}</p>
              <p className="mt-3 text-[11px] font-semibold text-[#98a2b3]">{review.name}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
