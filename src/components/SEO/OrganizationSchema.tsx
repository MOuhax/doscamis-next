import Script from "next/script";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://2tskitsofficial.com";

export default function OrganizationSchema() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "2TSKits",
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/2tskits logo.avif`,
      width: 512,
      height: 512,
    },
    description:
      "Kit calcio ufficiali e repliche di alta qualità. Maglie da calcio delle migliori squadre a prezzi accessibili con spedizione gratuita in Italia.",
    foundingDate: "2023",
    sameAs: [
      "https://www.instagram.com/2tskits.official/",
      "https://www.tiktok.com/@2tskits",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      availableLanguage: ["Italian", "English"],
      url: `${SITE_URL}/contact`,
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
    description: "Kit calcio ufficiali e repliche di alta qualità",
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    inLanguage: "it-IT",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/shop?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <Script
        id="organization-schema"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <Script
        id="website-schema"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
    </>
  );
}
