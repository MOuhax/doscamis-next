import type { Metadata } from "next";
import PoliticaSpedizionePage from "@/components/PoliticaSpedizione/PoliticaSpedizionePage";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://2tskitsofficial.com";

export const metadata: Metadata = {
  title: "Politica di Spedizione | 2TSKits",
  description:
    "Politica di spedizione 2TSKits: consegna standard gratuita, spedizione express in 6-10 giorni lavorativi, spedizioni in tutto il mondo e tracciamento ordine.",
  alternates: {
    canonical: `${SITE_URL}/politica-di-spedizione`,
  },
  openGraph: {
    title: "Politica di Spedizione | 2TSKits",
    description:
      "Consegna standard gratuita, express in 6-10 giorni lavorativi e spedizioni worldwide con tracciamento.",
    url: `${SITE_URL}/politica-di-spedizione`,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
};

export default function Page() {
  return <PoliticaSpedizionePage />;
}
