import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import ContactPage from "@/components/Contact/ContactPage";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contattaci | 2TSKits",
  description:
    "Contatta il team 2TSKits per assistenza su ordini, consegne, resi o domande sui prodotti. Rispondiamo entro 24 ore.",
  alternates: {
    canonical: `${SITE_URL}/contact`,
    languages: languages(`${SITE_URL}/contact`),
  },
  openGraph: {
    title: "Contattaci | 2TSKits",
    description:
      "Hai domande? Il nostro team è qui per aiutarti con ordini, spedizioni e resi.",
    url: `${SITE_URL}/contact`,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
};

const contactPageSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contattaci - 2TSKits",
  description: "Pagina di contatto per assistenza clienti 2TSKits",
  url: `${SITE_URL}/contact`,
  mainEntity: {
    "@type": "Organization",
    name: "2TSKits",
    url: SITE_URL,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      availableLanguage: ["Italian", "English"],
      url: `${SITE_URL}/contact`,
    },
    sameAs: [
      "https://www.instagram.com/2tskits.official/",
      "https://www.tiktok.com/@2tskits",
    ],
  },
};

export default function Page() {
  return (
    <>
      <script
        id="contact-page-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageSchema) }}
      />
      <ContactPage />
    </>
  );
}
