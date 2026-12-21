import { messages, type Locale } from "@/i18n/messages";
import { getHomepageCollections } from "@/get-api-data/product";
import { englishTitle } from "@/i18n/catalogue";
import Image from "next/image";
import { Link } from "@/i18n/client";
import HomeProductCard from "./HomeProductCard";
import OfferCountdown from "./OfferCountdown";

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
  const collections = await getHomepageCollections();
  const firstCollections = collections.slice(0, 5);
  const lastCollections = collections.slice(5);

  return (
    <main className="bg-white pt-[70px] font-product text-[#000]">
      <section className="mx-auto w-full max-w-[1080px]">
        <Link href="/shop" aria-label={copy.christmasSpecial3For25For37For4AndAFreeT}>
          <Image
            src={locale === "it" ? "/home/2tskits saldi invernali.jpg" : "/home/2tskits winter sale en.jpg"}
            alt={copy.christmasSpecial3For25For37For4AndAFreeT}
            width={1122}
            height={1402}
            priority
            fetchPriority="high"
            // Capped at 1080px wide, so phones get a phone-sized file instead of the 3840px one
            sizes="(max-width: 1080px) 100vw, 1080px"
            className="h-auto w-full"
          />
        </Link>
        <Link
          href="/shop"
          className="block bg-[#0f1f39] px-4 py-3 text-center text-[13px] font-bold uppercase leading-snug tracking-[0.06em] text-white sm:text-[15px]"
        >
          {copy.shirtsFrom} <span className="text-[#73d5fc]">{copy.offerPrice}</span>{" "}
          <s className="font-semibold text-white/50">{copy.regularPrice}</s>
          <span className="block text-[11px] font-semibold text-white/80 sm:inline sm:text-[13px]">
            <span className="hidden sm:inline"> · </span>
            {copy.get7ForThePriceOf4AtJust} <span className="text-[#73d5fc]">{copy.offerPricePerShirt}</span>
          </span>
        </Link>
        <h1 className="px-4 pt-5 text-center text-[13px] font-bold uppercase tracking-[0.1em] text-[#000]">
          {copy.homeHeading}
        </h1>
      </section>

      <OfferCountdown />

      <div className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-8 xl:px-6">
        {firstCollections.map((collection) => (
          <ProductCollection locale={locale} key={collection.title} collection={collection} />
        ))}
      </div>

      {locale === "it" && (
        <CampaignBanner
          src="/home/2tskits official banner.png"
          alt={copy.sale3For2}
          width={1536}
          height={500}
        />
      )}

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 xl:px-6">
        {lastCollections.slice(0, 2).map((collection) => (
          <ProductCollection locale={locale} key={collection.title} collection={collection} />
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
        {lastCollections.slice(2).map((collection) => (
          <ProductCollection locale={locale} key={collection.title} collection={collection} />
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

type Collection = Awaited<ReturnType<typeof getHomepageCollections>>[number];

function ProductCollection({ collection, locale = "it" }: { collection: Collection } & { locale?: Locale }) {
  const copy = messages[locale];
  const title = locale === "en" ? englishTitle(collection.title) : collection.title;
  return (
    <section
      className="border-b border-[#e5e7eb] py-8 font-product last:border-b-0"
      aria-labelledby={`collection-${collection.slug}`}
    >
      {/* Section header with lines */}
      <div className="mb-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-[#e5e7eb]" />
        <h2
          id={`collection-${collection.slug}`}
          className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#000]"
        >
          {title}
        </h2>
        <div className="h-px flex-1 bg-[#e5e7eb]" />
      </div>
      <div
        className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:pb-0 lg:grid-cols-6"
        aria-label={`${title} ${copy.productsAlt}`}
      >
        {collection.products.map((product) => (
          <div key={product.id} className="w-[44%] shrink-0 snap-start sm:w-auto">
            <HomeProductCard product={product} />
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-center">
        <Link
          href={`/categories/${collection.slug}`}
          className="rounded bg-[#000] px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#dc2626]"
        >
          {copy.viewAll}
        </Link>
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
          // (the 3x2 banner is an 800 KB PNG otherwise)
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
