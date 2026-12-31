import { englishOffer, spanishOffer } from "@/i18n/catalogue";
import { SITE_URL, SITE_LOGO_URL, INSTAGRAM_URL, TIKTOK_URL } from "@/lib/constants";

export default function OrganizationSchema({ english = false }: { english?: boolean }) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "DosCamis",
    url: SITE_URL,
    logo: SITE_LOGO_URL,
    sameAs: [INSTAGRAM_URL, TIKTOK_URL],
    description: english
      ? `Affordable club and national team football shirts. ${englishOffer}`
      : `Camisetas de fútbol de clubes y selecciones a buen precio. ${spanishOffer}`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      availableLanguage: ["Spanish", "English"],
      url: `${SITE_URL}${english ? "/en" : ""}/contact`,
    },
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: "DosCamis",
    description: english ? "Affordable football shirts" : "Camisetas de fútbol a buen precio",
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    inLanguage: english ? "en-GB" : "es-ES",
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
