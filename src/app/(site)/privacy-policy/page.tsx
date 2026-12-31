import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import PrivacyPolicyPage from "@/components/PrivacyPolicy/PrivacyPolicyPage";
import { SITE_URL } from "@/lib/constants";

const title = "Política de privacidad | DosCamis";
const description =
  "Consulta cómo recoge, utiliza y comparte DosCamis tus datos personales, qué cookies emplea y cómo puedes ejercer tus derechos.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE_URL}/privacy-policy`,
    languages: languages(`${SITE_URL}/privacy-policy`),
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/privacy-policy`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
};

export default function Page() {
  return <PrivacyPolicyPage />;
}
