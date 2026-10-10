import type { Metadata } from "next";
import Home from "@/components/Home";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Maglie da Calcio 2026/27 – Serie A, Nazionali e Retro | 2TSKits",
  description:
    "Maglie da calcio 2026/27 di Serie A, Premier League, nazionali e retro a prezzi accessibili. Spedizione gratuita in Italia, oltre 5000 clienti soddisfatti.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Maglie da Calcio 2026/27 | 2TSKits",
    description:
      "La casa delle maglie fatta da tifosi. Kit calcio di qualità a prezzi onesti.",
    url: SITE_URL,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
  twitter: {
    card: "summary_large_image",
    title: "Maglie da Calcio 2026/27 | 2TSKits",
    description: "Maglie da calcio di qualità con spedizione gratuita in Italia.",
  },
  keywords: [
    "kit calcio",
    "maglie calcio",
    "maglie da calcio",
    "maglie calcio 2026/27",
    "abbigliamento calcio",
    "maglie squadre calcio",
    "2tskits",
  ],
};

const homePageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}/#webpage`,
  url: SITE_URL,
  name: "Maglie da Calcio 2026/27 – Serie A, Nazionali e Retro | 2TSKits",
  description:
    "Maglie da calcio delle migliori squadre e nazionali a prezzi accessibili, con spedizione gratuita in Italia.",
  isPartOf: {
    "@id": `${SITE_URL}/#website`,
  },
  about: {
    "@id": `${SITE_URL}/#organization`,
  },
  primaryImageOfPage: {
    "@type": "ImageObject",
    url: `${SITE_URL}/2tskits logo.avif`,
  },
  inLanguage: "it-IT",
};

export default async function HomePage() {
  return (
    <>
      <script
        id="homepage-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homePageSchema) }}
      />
      <Home />
    </>
  );
}
