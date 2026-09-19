import type { Metadata } from "next";
import Script from "next/script";
import Home from "@/components/Home";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://2tskitsofficial.com";

export const metadata: Metadata = {
  title: "2TSKits | Kit Calcio Ufficiali e Repliche di Alta Qualità",
  description:
    "Kit calcio ufficiali e repliche di alta qualità. Maglie delle migliori squadre a prezzi accessibili con spedizione gratuita in Italia. Oltre 5000 clienti soddisfatti.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "2TSKits | Kit Calcio Ufficiali e Repliche",
    description:
      "La casa delle maglie fatta da tifosi. Kit calcio di qualità a prezzi onesti.",
    url: SITE_URL,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
  twitter: {
    card: "summary_large_image",
    title: "2TSKits | Kit Calcio",
    description: "Kit calcio di alta qualità con spedizione gratuita in Italia.",
  },
  keywords: [
    "kit calcio",
    "maglie calcio",
    "maglie da calcio",
    "kit calcio replica",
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
  name: "2TSKits | Kit Calcio Ufficiali e Repliche di Alta Qualità",
  description:
    "Kit calcio ufficiali e repliche di alta qualità. Maglie delle migliori squadre a prezzi accessibili.",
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
      <Script
        id="homepage-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homePageSchema) }}
      />
      <Home />
    </>
  );
}
