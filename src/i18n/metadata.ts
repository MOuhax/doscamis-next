import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/constants";
import { languages } from "./routes";

export function englishMetadata(path: string, heading: string, description: string): Metadata {
  const urls = languages(SITE_URL + path);
  const title = heading + " | " + SITE_NAME;
  return {
    title,
    description,
    alternates: { canonical: urls.en, languages: urls },
    openGraph: { title, description, siteName: SITE_NAME, url: urls.en, locale: "en_GB", type: "website" },
    twitter: { title, description, card: "summary_large_image" },
    icons: { icon: [{ url: "/favicon-48.png", sizes: "48x48", type: "image/png" }, { url: "/favicon-192.png", sizes: "192x192", type: "image/png" }], apple: "/apple-touch-icon.png" },
  };
}
