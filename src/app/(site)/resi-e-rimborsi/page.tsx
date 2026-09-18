import type { Metadata } from "next";
import ResiRimborsiPage from "@/components/ResiRimborsi/ResiRimborsiPage";

export const metadata: Metadata = {
  title: "Resi e Rimborsi | 2TSKits",
  description:
    "Come restituire un ordine 2TSKits: reso entro 14 giorni, spedizione di reso a carico del cliente e condizioni per i prodotti personalizzati.",
  alternates: {
    canonical: "/resi-e-rimborsi",
  },
  openGraph: {
    title: "Resi e Rimborsi | 2TSKits",
    description:
      "Reso entro 14 giorni, sostituzione taglia per errori nostri sui prodotti personalizzati.",
    type: "website",
    locale: "it_IT",
  },
};

export default function Page() {
  return <ResiRimborsiPage />;
}
