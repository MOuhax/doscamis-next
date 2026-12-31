import { contactDelivery } from "@/lib/contactDelivery";
import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import ContactPage from "@/components/Contact/ContactPage";
import { SITE_URL, INSTAGRAM_URL, TIKTOK_URL } from "@/lib/constants";

const title = "Contacto | DosCamis";
const description =
  "Contacta con DosCamis para resolver tus dudas sobre pedidos, envíos, devoluciones o productos.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE_URL}/contact`,
    languages: languages(`${SITE_URL}/contact`),
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/contact`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
};

const contactPageSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: "Contacto | DosCamis",
  description: "Atención al cliente de DosCamis",
  url: `${SITE_URL}/contact`,
  mainEntity: {
    "@type": "Organization",
    name: "DosCamis",
    url: SITE_URL,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      availableLanguage: ["Spanish", "English"],
      url: `${SITE_URL}/contact`,
    },
    sameAs: [INSTAGRAM_URL, TIKTOK_URL],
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
      <ContactPage formEnabled={contactDelivery().available} />
    </>
  );
}
