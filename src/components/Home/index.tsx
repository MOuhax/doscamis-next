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
    <main className="bg-white pt-[90px] text-black">
      <section className="mx-auto w-full max-w-[1080px]">
        <Link href="/shop" aria-label="Scopri la promozione prendi 3 paghi 2">
          <Image
            src="/home/2tskitofficial banner.webp"
            alt="Prendi 3 paghi 2, spedizione e personalizzazione gratuite"
            width={1080}
            height={1350}
            priority
            className="h-auto w-full"
          />
        </Link>
      </section>

      <OfferCountdown />

      <div className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-8 xl:px-6">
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

      <section className="border-t border-[#e5e5e5] py-12" aria-labelledby="instagram-reviews-title">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-6">
          <h2 id="instagram-reviews-title" className="mb-8 text-center text-sm font-extrabold uppercase tracking-[0.15em]">
            Recensioni Instagram
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {reviewScreenshots.map((src, index) => (
              <div key={src} className="relative aspect-[0.51] overflow-hidden border border-[#dedede] bg-[#f5f5f5]">
                <Image
                  src={src}
                  alt={`Recensione Instagram cliente ${index + 1}`}
                  fill
                  loading="eager"
                  unoptimized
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
                loading="eager"
                unoptimized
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
    <section className="border-b border-[#dedede] py-9 last:border-b-0" aria-labelledby={`collection-${collection.slug}`}>
      <h2 id={`collection-${collection.slug}`} className="mb-6 text-center text-sm font-extrabold uppercase tracking-[0.12em]">
        {collection.title}
      </h2>
      <div
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 lg:grid-cols-6 lg:gap-x-4"
        aria-label={`${collection.title} prodotti`}
      >
        {collection.products.map((product) => (
          <div key={product.id} className="w-[46%] shrink-0 snap-start sm:w-auto">
            <HomeProductCard product={product} />
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <Link
          href={`/categories/${collection.slug}`}
          className="bg-[#000] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-coral-dark disabled:cursor-not-allowed disabled:bg-gray-4"
        >
          VISUALIZZA TUTTO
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
          loading="eager"
          unoptimized
          className="h-auto w-full"
        />
      </Link>
    </section>
  );
}

function TrustpilotSection() {
  return (
    <section className="border-y border-[#dedede] bg-white py-14" aria-labelledby="trustpilot-title">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
        <div className="text-center">
          <p className="text-lg">2tskits è valutata</p>
          <h2 id="trustpilot-title" className="mt-1 text-4xl font-extrabold">Eccellente</h2>
          <p className="mt-2 text-sm text-[#555]">Basata su 547 recensioni</p>
          <div className="mt-4 flex justify-center gap-1" aria-label="5 stelle su Trustpilot">
            {[1, 2, 3, 4, 5].map((star) => (
              <span key={star} className="flex h-9 w-9 items-center justify-center bg-[#00b67a] text-2xl text-white">★</span>
            ))}
          </div>
          <p className="mt-2 font-semibold"><span className="text-[#00b67a]">★</span> Trustpilot</p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {trustpilotReviews.map((review) => (
            <article key={review.name} className="border-t border-[#dedede] pt-5">
              <div className="text-sm tracking-wider text-[#00b67a]">★★★★★</div>
              <h3 className="mt-3 text-sm font-extrabold">{review.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#555]">{review.text}</p>
              <p className="mt-4 text-xs font-semibold text-[#777]">{review.name}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
