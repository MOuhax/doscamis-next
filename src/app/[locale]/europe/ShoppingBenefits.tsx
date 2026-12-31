const benefits = [
  {
    en: ["Free shipping", "Across Europe"],
    es: ["Envío gratis", "A toda Europa"],
    icon: (
      <>
        <path
          fill="#d8f3ff"
          d="M2 17V5h12v12H8m-4 0H2M14 9h4l4 5v3h-2m-4 0h-2"
        />
        <circle cx="6" cy="18" r="2" fill="white" />
        <circle cx="18" cy="18" r="2" fill="white" />
        <path d="M5 11h6m-3-3 3 3-3 3" />
      </>
    ),
  },
  {
    en: ["Free keychain", "Your team’s design"],
    es: ["Llavero de regalo", "Con el escudo de tu equipo"],
    icon: (
      <>
        <path fill="#d8f3ff" d="M4 11 12 8l8 3v4q0 4-8 7-8-3-8-7z" />
        <circle cx="12" cy="5" r="3.5" />
        <path d="M12 6v5m-3 4 2 2 4-4" />
      </>
    ),
  },
  {
    en: ["Free printing", "Name and number"],
    es: ["Impresión gratis", "Nombre y dorsal"],
    icon: (
      <>
        <path fill="#d8f3ff" d="M8 3q4 6 8 0l5 2 2 5-5 2v9H6v-9l-5-2 2-5z" />
        <path d="M10 10h4l-3 7" />
      </>
    ),
  },
  {
    en: ["Secure payment", "Through Shopify"],
    es: ["Pago seguro", "A través de Shopify"],
    icon: (
      <>
        <rect x="4" y="10" width="16" height="12" rx="3" fill="#d8f3ff" />
        <path d="M7 10V7a5 5 0 0 1 10 0v3m-8 6 2 2 4-4" />
      </>
    ),
  },
];

export default function ShoppingBenefits({ locale }: { locale: "es" | "en" }) {
  return (
    <section aria-label={locale === "es" ? "Ventajas de comprar aquí" : "Shopping benefits"} className="bg-white">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-y-4 py-5 md:grid-cols-4 md:py-6">
        {benefits.map(({ [locale]: [title, detail], icon }) => (
          <li
            key={title}
            className="flex items-center justify-center gap-2 border-[#dce8f4] even:border-l md:not-first:border-l lg:gap-4"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6 shrink-0 text-[#15467b] sm:size-8"
            >
              {icon}
            </svg>
            <div className="w-28 min-[380px]:w-32 lg:w-auto">
              <p className="text-xs font-extrabold min-[380px]:text-sm lg:text-base">
                {title}
              </p>
              <p className="text-[10px] text-[#475467] min-[380px]:text-xs lg:text-sm">
                {detail}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
