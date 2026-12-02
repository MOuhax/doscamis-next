import { getHomepageCollections } from "@/get-api-data/product";
import Image from "next/image";
import Link from "next/link";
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

const trustpilotReviews = [
  { name: "Fortunato Zappalà", title: "È la seconda volta che ordino…", text: "Qualità eccellente e consegna puntuale. Le maglie sono curate in ogni dettaglio." },
  { name: "Claudio", title: "Consiglio vivamente di acquistare", text: "Servizio clienti sempre disponibile e prodotti davvero belli. Acquisterò ancora." },
  { name: "Raffaele Genovese", title: "Soddisfatto", text: "Arrivo degli articoli nei tempi previsti, qualità ottima e assistenza rapida." },
];

const serviceBanners = [
  { src: "/home/2tskitsofficial client01.png", alt: "Supporto rapido 24 ore su 24" },
  { src: "/home/2tskitsofficial client02.webp", alt: "Acquista in sicurezza" },
  { src: "/home/2tskitsofficial client03.png", alt: "Consegna rapida" },
];

export default async function Home() {
  const collections = await getHomepageCollections();
  const firstCollections = collections.slice(0, 5);
  const lastCollections = collections.slice(5);

  return (
    <main className="bg-white pt-[70px] font-product text-[#000]">
      <section className="mx-auto w-full max-w-[1080px]">
        <Link href="/shop" aria-label="Scopri la promozione Black Friday, prorogata fino a lunedì 7 dicembre">
          <Image
            src="/home/2tskits black friday prorogato.png"
            alt="Black Friday prorogato fino a lunedì 7 dicembre: prendi 3 paghi 2, prendi 5 paghi 3, prendi 7 paghi 4, portachiavi della tua squadra in regalo"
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
          className="block bg-[#0f1a12] px-4 py-3 text-center text-[13px] font-bold uppercase leading-snug tracking-[0.06em] text-white sm:text-[15px]"
        >
          Maglie da <span className="text-[#c6f432]">29,99 €</span>{" "}
          <s className="font-semibold text-white/50">34,99 €</s>
          <span className="block text-[11px] font-semibold text-white/80 sm:inline sm:text-[13px]">
            <span className="hidden sm:inline"> · </span>
            Con prendi 7 paghi 4 solo <span className="text-[#c6f432]">17,14 € a maglia</span>
          </span>
        </Link>
        <h1 className="px-4 pt-5 text-center text-[13px] font-bold uppercase tracking-[0.1em] text-[#000]">
          Maglie da calcio 2026/27 – Serie A, Nazionali e Retro
        </h1>
      </section>

      <OfferCountdown />

      <div className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-8 xl:px-6">
        {firstCollections.map((collection) => (
          <ProductCollection key={collection.title} collection={collection} />
        ))}
      </div>

      <CampaignBanner src="/home/2tskits official banner.png" alt="Promo 3 per 2 Super Saldi" width={1536} height={500} />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 xl:px-6">
        {lastCollections.slice(0, 2).map((collection) => (
          <ProductCollection key={collection.title} collection={collection} />
        ))}
      </div>

      <CampaignBanner
        src="/home/2tskitsofficial banner 3.webp"
        alt="Shopping sicuro e garantito, soddisfatti o rimborsati"
        width={1536}
        height={1112}
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 xl:px-6">
        {lastCollections.slice(2).map((collection) => (
          <ProductCollection key={collection.title} collection={collection} />
        ))}
      </div>

      <TrustpilotSection />

      <section className="border-t border-[#e5e7eb] py-10 font-product" aria-labelledby="instagram-reviews-title">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-6">
          {/* Section header with lines */}
          <div className="mb-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#e5e7eb]" />
            <h2 id="instagram-reviews-title" className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#000]">
              Recensioni Instagram
            </h2>
            <div className="h-px flex-1 bg-[#e5e7eb]" />
          </div>
          <div
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-2.5 sm:overflow-visible sm:pb-0 lg:grid-cols-6"
            aria-label="Recensioni Instagram scorrevoli"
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

      <section className="bg-[#fff] py-8" aria-label="Servizi al cliente">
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
                sizes={index === 2 ? "(max-width: 1536px) 100vw, 1536px" : "(max-width: 767px) 100vw, 768px"}
                className="h-auto w-full"
              />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

type Collection = Awaited<ReturnType<typeof getHomepageCollections>>[number];

function ProductCollection({ collection }: { collection: Collection }) {
  return (
    <section className="border-b border-[#e5e7eb] py-8 font-product last:border-b-0" aria-labelledby={`collection-${collection.slug}`}>
      {/* Section header with lines */}
      <div className="mb-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-[#e5e7eb]" />
        <h2 id={`collection-${collection.slug}`} className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#000]">
          {collection.title}
        </h2>
        <div className="h-px flex-1 bg-[#e5e7eb]" />
      </div>
      <div
        className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:pb-0 lg:grid-cols-6"
        aria-label={`${collection.title} prodotti`}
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
          Visualizza tutto
        </Link>
      </div>
    </section>
  );
}

function CampaignBanner({ src, alt, width, height }: { src: string; alt: string; width: number; height: number }) {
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

function TrustpilotSection() {
  return (
    <section className="border-y border-[#e5e7eb] bg-white py-10 font-product" aria-labelledby="trustpilot-title">
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-8">
        <div className="text-center">
          <p className="text-[13px] text-[#475467]">2tskits è valutata</p>
          <h2 id="trustpilot-title" className="mt-1 text-[28px] font-bold text-[#000] sm:text-[32px]">Eccellente</h2>
          <p className="mt-1.5 text-[12px] text-[#98a2b3]">Basata su 547 recensioni</p>
          <div className="mt-3 flex justify-center gap-0.5" aria-label="5 stelle su Trustpilot">
            {[1, 2, 3, 4, 5].map((star) => (
              <span key={star} className="flex h-7 w-7 items-center justify-center bg-[#00b67a] text-[16px] text-white">★</span>
            ))}
          </div>
          <p className="mt-2 text-[13px] font-semibold text-[#000]"><span className="text-[#00b67a]">★</span> Trustpilot</p>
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
