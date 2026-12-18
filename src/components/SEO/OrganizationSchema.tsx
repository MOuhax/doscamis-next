import { englishOffer } from "@/i18n/catalogue";
import { SITE_URL } from "@/lib/constants";

export default function OrganizationSchema({ english = false }: { english?: boolean }) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "2TSKits",
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/2tskits-logo.avif`,
      width: 512,
      height: 512,
    },
    description: english ? `Affordable club and national team football shirts. ${englishOffer}` :
      "Maglie da calcio delle migliori squadre e nazionali, di qualità e a prezzi accessibili, con spedizione gratuita in Italia.",
    foundingDate: "2023",
    sameAs: [
      "https://www.instagram.com/2tskits.official/",
      "https://www.tiktok.com/@2tskits",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      availableLanguage: ["Italian", "English"],
      url: `${SITE_URL}${english ? "/en" : ""}/contact`,
    },
    address: {
      "@type": "PostalAddress",
      addressCountry: "IT",
    },
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: "2TSKits",
    description: english ? "Affordable football shirts" : "Maglie da calcio di qualità a prezzi accessibili",
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    inLanguage: english ? "en-GB" : "it-IT",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}${english ? "/en" : ""}/shop?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  // Use regular script tags to ensure JSON-LD is in initial HTML for Googlebot
  return (
    <>
      <script
        id="organization-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        id="website-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
    </>
  );
}
