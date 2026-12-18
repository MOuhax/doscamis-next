import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import ResiRimborsiPage from "@/components/ResiRimborsi/ResiRimborsiPage";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Resi e Rimborsi | 2TSKits",
  description:
    "Come restituire un ordine 2TSKits: reso entro 14 giorni, spedizione di reso a carico del cliente e condizioni per i prodotti personalizzati.",
  alternates: {
    canonical: `${SITE_URL}/resi-e-rimborsi`,
    languages: languages(`${SITE_URL}/resi-e-rimborsi`),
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
