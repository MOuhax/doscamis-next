import type { Metadata } from "next";
import ResiRimborsiPage from "@/components/ResiRimborsi/ResiRimborsiPage";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://2tskitsofficial.com";

export const metadata: Metadata = {
  title: "Resi e Rimborsi | 2TSKits",
  description:
    "Come restituire un ordine 2TSKits: reso entro 14 giorni, spedizione di reso a carico del cliente e condizioni per i prodotti personalizzati.",
  alternates: {
    canonical: `${SITE_URL}/resi-e-rimborsi`,
  },
  openGraph: {
    title: "Resi e Rimborsi | 2TSKits",
    description:
      "Reso entro 14 giorni, sostituzione taglia per errori nostri sui prodotti personalizzati.",
    url: `${SITE_URL}/resi-e-rimborsi`,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
};

export default function Page() {
  return <ResiRimborsiPage />;
}
