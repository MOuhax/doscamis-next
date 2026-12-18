import { messages, type Locale } from "@/i18n/messages";
import Image from "next/image";
import LanguageSwitch from "@/i18n/LanguageSwitch";
import { Link } from "@/i18n/client";

const customerPhotos = [
  { src: "/instagram/footer1.webp", position: "50% 58%" },
  { src: "/instagram/footer5.webp", position: "50% 50%" },
  { src: "/instagram/footer4.webp", position: "50% 42%" },
  { src: "/instagram/footer3.webp", position: "50% 50%" },
  { src: "/instagram/footer2.webp", position: "50% 50%" },
  { src: "/instagram/footer1.webp", position: "50% 58%" },
];

function TikTokIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 fill-current">
      <path d="M16.6 2c.25 2.18 1.46 3.48 3.4 3.62v3.09a7.4 7.4 0 0 1-3.36-.78v6.19c0 3.88-2.72 6.62-6.56 6.62a6.6 6.6 0 0 1-6.58-6.6 6.6 6.6 0 0 1 7.7-6.5v3.2a3.5 3.5 0 1 0 2.29 3.28V2h3.11Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 fill-none stroke-current stroke-[1.8]">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.6" r="1" className="fill-current stroke-none" />
    </svg>
  );
}

const Footer = ({ locale = "it" }: { locale?: Locale }) => {
  const copy = messages[locale];
  const footerGroups = [
    {
      title: "INFO",
      links: [
        { label: "FAQ", href: "/faq" },
        { label: copy.contact, href: "/contact" },
        { label: copy.aboutUs, href: "/chi-siamo" },
        { label: copy.payments, href: "/faq#pagamenti" },
      ],
    },
    {
      title: copy.legal,
      links: [
        { label: copy.shippingPolicy, href: "/politica-di-spedizione" },
        { label: copy.returnsAndRefunds, href: "/resi-e-rimborsi" },
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: copy.gdprCompliance, href: "/conformita-gdpr" },
      ],
    },
  ];

  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#000000] text-white">
      <div className="mx-auto w-full max-w-[1760px] px-5 sm:px-8 xl:px-10">
        <div className="grid gap-12 py-12 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:py-16">
          <section aria-labelledby="customer-gallery-title">
            <h2
              id="customer-gallery-title"
              className="mb-7 text-xl font-extrabold uppercase tracking-[-0.02em] sm:text-2xl"
            >
              {copy.over5000HappyCustomers}
            </h2>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-4">
              {customerPhotos.map((photo, index) => (
                <div
                  key={`${photo.src}-${index}`}
                  className={`relative aspect-[4/5] overflow-hidden bg-[#171717] ${
                    index % 2 === 1 ? "sm:translate-y-4" : ""
                  }`}
                >
                  <Image
                    src={photo.src}
                    alt={copy.photoReviewFromA2TSKitsCustomer}
                    fill
                    loading="lazy"
                    unoptimized
                    sizes="(max-width: 639px) 30vw, (max-width: 1023px) 15vw, 8vw"
                    className="object-cover"
                    style={{ objectPosition: photo.position }}
                  />
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="newsletter-title" className="lg:pt-8">
            <h2
              id="newsletter-title"
              className="mb-6 text-xl font-extrabold uppercase tracking-[-0.02em] sm:text-2xl"
            >
              {copy.stayInTheLoop}
            </h2>

            <form className="space-y-3" action="#">
              <label htmlFor="footer-email" className="sr-only">
                Email
              </label>
              <input
                id="footer-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="Email"
                className="h-13 w-full rounded-[10px] border border-[#737373] bg-[#000000] px-4 text-sm text-white outline-none placeholder:text-[#737373] focus:border-white focus:ring-1 focus:ring-white"
              />
              <button
                type="submit"
                className="h-13 w-full rounded-[8px] bg-white text-sm font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#e5e5e5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {copy.subscribe}
              </button>
            </form>
          </section>
        </div>

        <div className="border-t border-[#525252] py-12 sm:py-16 lg:py-18">
          <div className="grid gap-12 sm:grid-cols-3 sm:gap-8">
            {footerGroups.map((group) => (
              <section key={group.title} className="sm:mx-auto sm:min-w-[180px]">
                <h2 className="mb-8 text-xl font-extrabold tracking-[-0.02em]">
                  {group.title}
                </h2>
                <ul className="flex flex-col gap-5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm font-semibold text-[#f5f5f5] transition-colors hover:text-[#a3a3a3]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}

            <section className="sm:mx-auto sm:min-w-[220px]">
              <h2 className="mb-7 text-xl font-extrabold tracking-[-0.02em]">
                {copy.followUs}
              </h2>
              <ul className="flex flex-col gap-4">
                <li>
                  <Link
                    href="https://www.tiktok.com/@2tskits_official"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-4 text-base text-[#f5f5f5] transition-colors hover:text-[#a3a3a3]"
                  >
                    <TikTokIcon />
                    <span>@2tskits_official</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://www.instagram.com/2tskits.official"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-4 text-base text-[#f5f5f5] transition-colors hover:text-[#a3a3a3]"
                  >
                    <InstagramIcon />
                    <span>@2tskits.official</span>
                  </Link>
                </li>
              </ul>
            </section>
          </div>
        </div>

        <div className="border-t border-[#525252] py-5 text-center sm:text-right">
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[#d4d4d4] sm:justify-end sm:text-sm">
            <LanguageSwitch footer />
            <span>© {year} {copy.copyright}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
