import type { Metadata } from "next";
import { SITE_URL } from "@/lib/constants";
import { languages } from "./routes";

export function englishMetadata(path: string, heading: string, description: string): Metadata {
  const urls = languages(SITE_URL + path);
  const title = heading + " | 2TSKits";
  return {
    title,
    description,
    alternates: { canonical: urls.en, languages: urls },
    openGraph: { title, description, siteName: "2TSKits", url: urls.en, locale: "en_GB", type: "website" },
    twitter: { title, description, card: "summary_large_image" },
    icons: { icon: "/2tskits-logo.avif", apple: "/2tskits-logo.avif" },
  };
}
