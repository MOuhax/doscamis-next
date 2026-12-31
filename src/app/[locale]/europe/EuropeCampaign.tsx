import ShoppingBenefits from "./ShoppingBenefits";
import CollectionBadge from "./CollectionBadge";
import BundleBanner from "./BundleBanner";
import type { Metadata } from "next";
import Image from "next/image";
import ProductItem from "@/components/Common/ProductItem";
import MobileShopBar from "./MobileShopBar";
import { getFeaturedShirts } from "./featuredShirts";
import { getClub, getClubLogo } from "@/utils/clubs";
import { Link } from "@/i18n/client";
import { languages } from "@/i18n/routes";
import { messages } from "@/i18n/messages";
import { SITE_NAME, SITE_URL, SITE_LOGO_URL } from "@/lib/constants";
import { optionalCatalogueRead } from "@/lib/readCatalogue";

type CampaignLocale = "es" | "en";

const campaign = {
  es: {
    headline: "Camisetas de fútbol",
    shipping: "Envío gratis a toda Europa",
    description: "Elige tres camisetas de fútbol y llévate la más barata gratis. Camisetas de clubes, selecciones y modelos retro con envío estándar gratis a toda Europa.",
    take: "Llévate 3",
    pay: "y paga 2",
    terms: "Combina equipos y tallas. La camiseta más barata te sale gratis.",
    shop: "Ver camisetas de fútbol",
    image: "Compra camisetas de fútbol y llévate un llavero de tu equipo de regalo",
    shopBy: "Comprar por colección",
    favourites: "Las favoritas de la afición",
    viewAll: "Ver todas las camisetas",
    faqHeading: "Envíos y pedidos",
    questions: [
      [
        "¿Cómo funciona la oferta de camisetas?",
        "Añade tres camisetas a la cesta y la más barata te saldrá gratis. Si te llevas cinco, pagas tres. Si te llevas siete, pagas cuatro. El descuento se aplica automáticamente.",
      ],
      [
        "¿Cuánto cuesta el envío?",
        "El envío estándar es gratuito en toda Europa. Te enviaremos los datos de seguimiento por correo para que puedas seguir tu paquete.",
      ],
      [
        "¿Puedo añadir un nombre y un dorsal?",
        "Sí. Elige tu camiseta e introduce el nombre y el dorsal en la página del producto. La personalización es gratuita. Ten en cuenta que las camisetas personalizadas tardan entre 4 y 6 días más en llegar.",
      ],
      ["¿En qué moneda se muestran los precios?", "Los precios se muestran en euros (€)."],
    ],
    contact: "Contacta con nuestro equipo",
  },
  en: {
    headline: "Football shirts",
    shipping: "Free shipping across Europe",
    description: "Pick three football shirts and get the cheapest one free. Shop club, retro and national team shirts with free standard delivery across Europe.",
    take: "Get 3 shirts",
    pay: "Pay for 2",
    terms: "Mix teams and sizes. The cheapest shirt is free.",
    shop: "Shop football shirts",
    image: "Shop football shirts and get a free keychain featuring your team",
    shopBy: "Shop by collection",
    favourites: "Fan favourites",
    viewAll: "View all shirts",
    faqHeading: "Shipping & Orders",
    questions: [
      [
        "How does the shirt offer work?",
        "Add three shirts to your cart and the lowest-priced one is free. For five shirts, you pay for three. For seven, you pay for four. The discount applies automatically.",
      ],
      [
        "How much is delivery?",
        "Standard delivery across Europe is free. We’ll email you tracking details so you can follow your parcel.",
      ],
      [
        "Can I add a name and number?",
        "Yes. Choose your shirt and enter the name and number on the product page. Personalisation is free. Allow an extra 4–6 days for personalised shirts.",
      ],
      ["Which currency are prices in?", "We display prices in euros (€)."],
    ],
    contact: "Contact our team",
  },
};

export function campaignMetadata(locale: CampaignLocale): Metadata {
  const { headline, shipping, description } = campaign[locale];
  const title = [headline, shipping, SITE_NAME].join(" | ");
  const urls = languages(SITE_URL + "/europe");
  const url = urls[locale];
  return {
    title,
    description,
    alternates: { canonical: url, languages: urls },
    openGraph: { title, description, url, locale: locale === "es" ? "es_ES" : "en_GB", siteName: SITE_NAME, images: [SITE_LOGO_URL] },
    twitter: { title, description, card: "summary", images: [SITE_LOGO_URL] },
    icons: { icon: [{ url: "/favicon-48.png", sizes: "48x48", type: "image/png" }, { url: "/favicon-192.png", sizes: "192x192", type: "image/png" }], apple: "/apple-touch-icon.png" },
  };
}

const collections = [
  "special-edition", "retro", "serie-a", "nazionali", "la-liga", "completini-bambino",
] as const;

// Editorial links only when the catalogue is unreachable. Never infer prices or stock.
const savedShirts: Record<string, Record<CampaignLocale, string>> = {
  "real-madrid-25-26-home": { es: "Real Madrid · Primera equipación 25/26", en: "Real Madrid Home 25/26" },
  "barcellona-home-14-15": { es: "Barcelona · Primera equipación 14/15", en: "Barcelona Home 14/15" },
  "arsenal-maglia-home-2026-27": { es: "Arsenal · Primera equipación 26/27", en: "Arsenal Home 26/27" },
  "inter-milan-home-26-27": { es: "Inter de Milán · Primera equipación 26/27", en: "Inter Milan Home 26/27" },
  "25-26-bayern-munich-third": { es: "Bayern de Múnich · Tercera equipación 25/26", en: "Bayern Munich Third 25/26" },
  "liverpool-maglia-home-2026-27": { es: "Liverpool · Primera equipación 26/27", en: "Liverpool Home 26/27" },
  "psg-home-2025-26": { es: "PSG · Primera equipación 25/26", en: "PSG Home 25/26" },
  "juventus-maglia-home-2026-27": { es: "Juventus · Primera equipación 26/27", en: "Juventus Home 26/27" },
};

export default async function EuropeCampaign({ locale }: { locale: CampaignLocale }) {
  const copy = campaign[locale];
  const labels = messages[locale].homeCollections;
  // Keep the campaign and collection links available during a temporary catalogue outage.
  const featured = await optionalCatalogueRead(getFeaturedShirts(), null);

  return (
    <main className="bg-white pt-[70px] text-[#0f1f39]">
      <section
        id="campaign-hero"
        className="overflow-hidden bg-[linear-gradient(115deg,#08162b_25%,#123669_74%,#18539a)] text-white"
      >
        <div className="mx-auto grid max-w-7xl items-center px-5 py-8 text-center md:grid-cols-2 md:px-10 md:py-14 md:text-left">
          <div>
            <p className="flex items-center justify-center gap-2 text-sm font-bold md:justify-start">
              <svg
                aria-hidden="true"
                width="23"
                height="23"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#73d5fc"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 17H1V5h13v12H8m6-9h4l5 6v3h-2m-5 0h-2" />
                <circle cx="5.5" cy="17" r="2.5" />
                <circle cx="18.5" cy="17" r="2.5" />
                <path d="M4 11h7m-3-3 3 3-3 3" />
              </svg>
              {copy.shipping}
            </p>
            <h1 className="mt-5 text-[clamp(2.5rem,6vw,5.5rem)] font-black uppercase leading-[0.95] tracking-[-0.055em]">
              {copy.take}
              <br />
              <span className="text-[#73d5fc]">{copy.pay}</span>
            </h1>
            <p className="mt-4 text-base md:text-lg">
              {copy.terms}
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-6 rounded-full bg-[#73d5fc] px-7 py-3.5 font-bold text-[#08162b] transition-colors hover:bg-white"
            >
              {copy.shop} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <Link
            href="/shop"
            className="relative mx-auto mt-6 block aspect-[1.75] w-full max-w-[600px] overflow-hidden [container-type:inline-size] md:mt-0"
          >
            {/* Frame the artwork without the PNG's transparent outer margins. */}
            <Image
              src="/home/football-keychain.png"
              alt={copy.image}
              width={1122}
              height={882}
              priority
              sizes="(max-width: 767px) 122vw, (max-width: 1280px) 60vw, 732px"
              className="absolute -left-[9%] -top-[39%] h-auto w-[122%] max-w-none"
              // The original English badge starts at (456, 605) in the 1122 × 882 artwork.
              style={locale === "es" ? { clipPath: "polygon(0 0,100% 0,100% 68.5%,40.6% 68.5%,40.6% 100%,0 100%)" } : undefined}
            />
            {locale === "es" && (
              <span
                aria-hidden="true"
                className="absolute left-[40.5%] top-[76%] flex h-[20%] w-[58.5%] items-center justify-center gap-[2cqw] rounded-full bg-[#73d5fc] text-left text-[3.5cqw] font-black uppercase leading-none text-[#08162b]"
              >
                <span className="text-[6cqw]">🎁</span>
                <span>De regalo<br />Llavero de tu equipo</span>
              </span>
            )}
          </Link>
        </div>
      </section>
      <ShoppingBenefits locale={locale} />
      <nav
        aria-label={copy.shopBy}
        className="bg-[#f1f6fb] px-1 py-4 sm:py-6"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-3 gap-y-4 sm:grid-cols-6">
          {collections.map((slug) => (
            <Link
              key={slug}
              href={`/categories/${slug}`}
              className="group flex flex-col items-center gap-2 rounded-lg text-center text-[11px] font-bold hover:text-[#155991] focus-visible:outline-2 min-[360px]:text-xs md:text-sm"
            >
              <span className="grid size-14 place-items-center rounded-full bg-white shadow-sm ring-1 ring-[#dce8f4] group-hover:ring-[#73d5fc] sm:size-17">
                <CollectionBadge slug={slug} />
              </span>
              {labels[slug]}
            </Link>
          ))}
        </div>
      </nav>
      {(featured === null || featured.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 py-9 sm:px-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">
              {copy.favourites}
            </h2>
            <Link
              className="text-right text-sm font-bold underline underline-offset-4"
              href="/shop"
            >
              {copy.viewAll}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4 md:gap-x-5">
            {featured === null
              ? Object.entries(savedShirts).map(([slug, title]) => (
                  <Link
                    key={slug}
                    href={`/products/${slug}`}
                    prefetch={false}
                    className="group text-sm font-bold"
                  >
                    <span className="relative mb-3 block aspect-[4/5] border border-[#e5e7eb]">
                      <Image
                        src={`/home/europe/${slug}.webp`}
                        alt=""
                        fill
                        unoptimized
                        className="object-contain p-2"
                      />
                    </span>
                    <span className="group-hover:underline">{title[locale]}</span>
                  </Link>
                ))
              : featured.map((product) => (
                  <ProductItem
                    key={product.id}
                    item={product}
                    fallbackImage={
                      savedShirts[product.slug]
                        ? `/home/europe/${product.slug}.webp`
                        : getClubLogo(getClub(product.title) ?? "")
                    }
                  />
                ))}
          </div>
        </section>
      )}
      <BundleBanner locale={locale} />
      <section className="mx-auto max-w-3xl px-5 py-12">
        <h2 className="mb-5 text-2xl font-extrabold">{copy.faqHeading}</h2>
        {copy.questions.map(([question, answer]) => (
          <details key={question} className="border-b border-[#d6dfe9]">
            <summary className="cursor-pointer py-4 font-bold">
              {question}
            </summary>
            <p className="pb-5 leading-relaxed">{answer}</p>
          </details>
        ))}
        <Link
          href="/contact"
          className="mt-6 inline-block font-semibold underline"
        >
          {copy.contact}
        </Link>
      </section>
      <MobileShopBar locale={locale} />
    </main>
  );
}
