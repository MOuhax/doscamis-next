import "./css/style.css";
import DocumentLanguage from "@/i18n/DocumentLanguage";
import type { Locale } from "@/i18n/routes";
import { clientMessages } from "@/i18n/messages";
import { Metadata } from "next";
import { connection } from "next/server";
import { getSeoSettings, getSiteName } from "@/get-api-data/seo-setting";
import localFont from "next/font/local";
import ConsentAnalytics from "@/components/Providers/ConsentAnalytics";
import CookieConsent from "@/components/Common/CookieConsent";
import PostHogAnalytics from "@/components/Providers/PostHogAnalytics";

// Self-hosted so builds don't depend on fetching from Google Fonts.
const dm_sans = localFont({
  src: "./fonts/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000",
  style: "normal",
  variable: "--font-body",
  display: "swap",
});

export const icons: Metadata["icons"] = {
  icon: [
    { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    { url: "/favicon-192.png", sizes: "192x192", type: "image/png" },
    { url: "/favicon-512.png", sizes: "512x512", type: "image/png" },
  ],
  shortcut: "/favicon-48.png",
  apple: "/apple-touch-icon.png",
};

export async function generateMetadata(): Promise<Metadata> {
  if (!process.env.DATABASE_URL) await connection();
  const seoSettings = await getSeoSettings();
  const site_name = await getSiteName();
  return {
    title: `${seoSettings?.siteTitle || "Home"} | ${site_name}`,
    description:
      seoSettings?.metadescription ||
      "2TSKits - Maglie da calcio di qualità a prezzi accessibili. Spedizione gratuita in Italia.",
    keywords: seoSettings?.metaKeywords || "kit calcio, maglie calcio, abbigliamento calcio",
    openGraph: {
      images: seoSettings?.metaImage ? [seoSettings.metaImage] : [],
    },
    icons,
  };
}

export default async function Document({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <DocumentLanguage locale={locale} messages={clientMessages[locale]} font={dm_sans.variable}>
      {children}
      {locale !== "it" && (
        <>
          <CookieConsent />
          <ConsentAnalytics />
          <PostHogAnalytics />
        </>
      )}
    </DocumentLanguage>
  );
}
