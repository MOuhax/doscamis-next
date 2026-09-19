import type { Metadata } from "next";
import PrivacyPolicyPage from "@/components/PrivacyPolicy/PrivacyPolicyPage";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://2tskitsofficial.com";

export const metadata: Metadata = {
  title: "Privacy Policy | 2TSKits",
  description:
    "Informativa sulla privacy 2TSKits: come raccogliamo, utilizziamo e divulghiamo le tue informazioni personali, cookie, diritti e contatti.",
  alternates: {
    canonical: `${SITE_URL}/privacy-policy`,
  },
  openGraph: {
    title: "Privacy Policy | 2TSKits",
    description:
      "Come raccogliamo, utilizziamo e proteggiamo le tue informazioni personali.",
    url: `${SITE_URL}/privacy-policy`,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
};

export default function Page() {
  return <PrivacyPolicyPage />;
}
