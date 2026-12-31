import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import GdprPage from "@/components/Gdpr/GdprPage";
import { SITE_URL } from "@/lib/constants";

const title = "Cumplimiento del RGPD | DosCamis";
const description =
  "Descubre qué datos personales recoge DosCamis, cómo los utiliza y protege, con quién los comparte y qué derechos te reconoce el RGPD.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE_URL}/conformita-gdpr`,
    languages: languages(`${SITE_URL}/conformita-gdpr`),
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/conformita-gdpr`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
};

export default function Page() {
  return <GdprPage />;
}
