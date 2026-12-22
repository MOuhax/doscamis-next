import ShoppingBenefits from "./ShoppingBenefits";
import CollectionBadge from "./CollectionBadge";
import BundleBanner from "./BundleBanner";
import type { Metadata } from "next";
import Image from "next/image";
import { TrustpilotSection } from "@/components/Home";
import ProductItem from "@/components/Common/ProductItem";
import MobileShopBar from "./MobileShopBar";
import { getFeaturedShirts } from "./featuredShirts";
import { getClub, getClubLogo } from "@/utils/clubs";
import { Link } from "@/i18n/client";
import { SITE_URL } from "@/lib/constants";
import { optionalCatalogueRead } from "@/lib/readCatalogue";

export const revalidate = 60;

const title = "Football shirts | Free shipping across Europe | 2TSKits";
const description =
  "Pick three football shirts and get the cheapest one free. Shop club, retro and national team shirts with free standard delivery across Europe.";
const url = SITE_URL + "/en/europe";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, locale: "en_GB", siteName: "2TSKits" },
  icons: { icon: [{ url: "/favicon-48.png", sizes: "48x48", type: "image/png" }, { url: "/favicon-192.png", sizes: "192x192", type: "image/png" }], apple: "/apple-touch-icon.png" },
};

const collections = [
  ["special-edition", "Special editions"],
  ["retro", "Retro shirts"],
  ["serie-a", "Serie A"],
  ["nazionali", "National teams"],
  ["la-liga", "La Liga"],
  ["completini-bambino", "Kids’ kits"],
] as const;

// Editorial links only when the catalogue is unreachable. Never infer prices or stock.
const savedShirts: Record<string, string> = {
  "real-madrid-25-26-home": "Real Madrid Home 25/26",
  "barcellona-home-14-15": "Barcelona Home 14/15",
  "arsenal-maglia-home-2026-27": "Arsenal Home 26/27",
  "inter-milan-home-26-27": "Inter Milan Home 26/27",
  "25-26-bayern-munich-third": "Bayern Munich Third 25/26",
  "liverpool-maglia-home-2026-27": "Liverpool Home 26/27",
  "psg-home-2025-26": "PSG Home 25/26",
  "juventus-maglia-home-2026-27": "Juventus Home 26/27",
};

export default async function EuropeCampaign() {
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
              Free shipping across Europe
            </p>
            <h1 className="mt-5 text-[clamp(2.5rem,6vw,5.5rem)] font-black uppercase leading-[0.95] tracking-[-0.055em]">
              Get 3 shirts
              <br />
              <span className="text-[#73d5fc]">Pay for 2</span>
            </h1>
            <p className="mt-4 text-base md:text-lg">
              Mix teams and sizes. The cheapest shirt is free.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-6 rounded-full bg-[#73d5fc] px-7 py-3.5 font-bold text-[#08162b] transition-colors hover:bg-white"
            >
              Shop football shirts <span aria-hidden="true">→</span>
            </Link>
          </div>
          <Link
            href="/shop"
            className="relative mx-auto mt-6 block aspect-[1.75] w-full max-w-[600px] overflow-hidden md:mt-0"
          >
            {/* Frame the artwork without the PNG's transparent outer margins. */}
            <Image
              src="/home/football-keychain.png"
              alt="Shop football shirts and get a free keychain featuring your team"
              width={1122}
              height={882}
              priority
              sizes="(max-width: 767px) 122vw, (max-width: 1280px) 60vw, 732px"
              className="absolute -left-[9%] -top-[39%] h-auto w-[122%] max-w-none"
            />
          </Link>
        </div>
      </section>
      <ShoppingBenefits />
      <nav
        aria-label="Shop by collection"
        className="bg-[#f1f6fb] px-1 py-4 sm:py-6"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-3 gap-y-4 sm:grid-cols-6">
          {collections.map(([slug, label]) => (
            <Link
              key={slug}
              href={`/categories/${slug}`}
              className="group flex flex-col items-center gap-2 rounded-lg text-center text-[11px] font-bold hover:text-[#155991] focus-visible:outline-2 min-[360px]:text-xs md:text-sm"
            >
              <span className="grid size-14 place-items-center rounded-full bg-white shadow-sm ring-1 ring-[#dce8f4] group-hover:ring-[#73d5fc] sm:size-17">
                <CollectionBadge slug={slug} />
              </span>
              {label}
            </Link>
          ))}
        </div>
      </nav>
      {(featured === null || featured.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 py-9 sm:px-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">
              Fan favourites
            </h2>
            <Link
              className="text-sm font-bold underline underline-offset-4"
              href="/shop"
            >
              View all shirts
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
                    <span className="group-hover:underline">{title}</span>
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
      <BundleBanner />
      <TrustpilotSection locale="en" />
      <section className="mx-auto max-w-3xl px-5 py-12">
        <h2 className="mb-5 text-2xl font-extrabold">Shipping &amp; Orders</h2>
        {[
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
        ].map(([question, answer]) => (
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
          Contact our team
        </Link>
      </section>
      <MobileShopBar />
    </main>
  );
}
