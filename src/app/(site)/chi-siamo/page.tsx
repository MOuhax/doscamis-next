import type { Metadata } from "next";
import Script from "next/script";
import ChiSiamoPage from "@/components/ChiSiamo/ChiSiamoPage";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://2tskitsofficial.com";

export const metadata: Metadata = {
  title: "Chi Siamo | 2TSKits",
  description:
    "Scopri 2TSKits: maglie da calcio di qualità, prezzi onesti, +5000 clienti soddisfatti e supporto dedicato via WhatsApp e Instagram.",
  alternates: {
    canonical: `${SITE_URL}/chi-siamo`,
  },
  openGraph: {
    title: "Chi Siamo | 2TSKits",
    description:
      "La casa delle maglie fatta da tifosi: qualità controllata, promo 3×2 e assistenza vera.",
    url: `${SITE_URL}/chi-siamo`,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
};

const aboutPageSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "Chi Siamo - 2TSKits",
  description: "La storia di 2TSKits: maglie da calcio di qualità create da tifosi per tifosi.",
  url: `${SITE_URL}/chi-siamo`,
  mainEntity: {
    "@id": `${SITE_URL}/#organization`,
  },
};

export default function Page() {
  return (
    <>
      <Script
        id="about-page-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema) }}
      />
      <ChiSiamoPage />
    </>
  );
}
