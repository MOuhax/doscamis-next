import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import ChiSiamoPage from "@/components/ChiSiamo/ChiSiamoPage";
import { SITE_URL } from "@/lib/constants";

const title = "Quiénes somos | DosCamis";
const description =
  "Conoce al equipo de DosCamis y descubre cómo elegimos nuestras camisetas de fútbol. Te atendemos por WhatsApp e Instagram.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE_URL}/chi-siamo`,
    languages: languages(`${SITE_URL}/chi-siamo`),
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/chi-siamo`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
};

const aboutPageSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "Quiénes somos | DosCamis",
  description: "La historia de DosCamis y sus camisetas de fútbol hechas por aficionados para aficionados.",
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
