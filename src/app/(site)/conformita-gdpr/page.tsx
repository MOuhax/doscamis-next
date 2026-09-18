import type { Metadata } from "next";
import GdprPage from "@/components/Gdpr/GdprPage";

export const metadata: Metadata = {
  title: "Conformità GDPR | 2TSKits",
  description:
    "Come 2TSKits protegge i tuoi dati personali: dati raccolti, finalità, sicurezza, condivisione e i tuoi diritti secondo il GDPR (Reg. UE 2016/679).",
  alternates: {
    canonical: "/conformita-gdpr",
  },
  openGraph: {
    title: "Conformità GDPR | 2TSKits",
    description:
      "Trasparenza sui tuoi dati: raccolta, utilizzo, protezione e diritti.",
    type: "website",
    locale: "it_IT",
  },
};

export default function Page() {
  return <GdprPage />;
}
