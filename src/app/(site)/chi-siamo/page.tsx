import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import ChiSiamoPage from "@/components/ChiSiamo/ChiSiamoPage";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Chi Siamo | 2TSKits",
  description:
    "Scopri 2TSKits: maglie da calcio di qualità, prezzi onesti, +5000 clienti soddisfatti e supporto dedicato via WhatsApp e Instagram.",
  alternates: {
    canonical: `${SITE_URL}/chi-siamo`,
    languages: languages(`${SITE_URL}/chi-siamo`),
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
      <script
        id="about-page-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageSchema) }}
      />
      <ChiSiamoPage />
    </>
  );
}
