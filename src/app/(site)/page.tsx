import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import Home from "@/components/Home";
import { SITE_LOGO_URL, SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: { absolute: "DosCamis | Camisetas de fútbol 2026/27 de clubes y selecciones" },
  description:
    "Encuentra camisetas de fútbol de la temporada 2026/27 de LaLiga, la Serie A, la Premier League y las selecciones nacionales. Descubre también la colección retro.",
  alternates: {
    canonical: SITE_URL,
    languages: languages(SITE_URL),
  },
  openGraph: {
    title: "DosCamis | Camisetas de fútbol 2026/27",
    description:
      "Camisetas de fútbol para aficionados como tú. Encuentra la equipación de tu equipo a buen precio.",
    url: SITE_URL,
    siteName: "DosCamis",
    images: [{ url: SITE_LOGO_URL, alt: "DosCamis" }],
    type: "website",
    locale: "es_ES",
  },
  twitter: {
    card: "summary",
    images: [SITE_LOGO_URL],
    title: "DosCamis | Camisetas de fútbol 2026/27",
    description: "Descubre las camisetas de fútbol de tus clubes y selecciones favoritos.",
  },
  keywords: [
    "equipaciones de fútbol",
    "camisetas retro",
    "camisetas de fútbol",
    "camisetas de fútbol 2026/27",
    "ropa de fútbol",
    "camisetas de equipos de fútbol",
    "DosCamis",
  ],
};

const homePageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}/#webpage`,
  url: SITE_URL,
  name: "DosCamis | Camisetas de fútbol 2026/27 de clubes y selecciones",
  description:
    "Camisetas de fútbol de clubes y selecciones a precios asequibles.",
  isPartOf: {
    "@id": `${SITE_URL}/#website`,
  },
  about: {
    "@id": `${SITE_URL}/#organization`,
  },
  primaryImageOfPage: {
    "@type": "ImageObject",
    url: SITE_LOGO_URL,
  },
  inLanguage: "es-ES",
};

export default async function HomePage() {
  return (
    <>
      <script
        id="homepage-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homePageSchema) }}
      />
      <Home locale="es" />
    </>
  );
}
