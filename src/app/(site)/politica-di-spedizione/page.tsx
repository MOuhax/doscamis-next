import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import PoliticaSpedizionePage from "@/components/PoliticaSpedizione/PoliticaSpedizionePage";
import { SITE_URL } from "@/lib/constants";

const title = "Política de envíos | DosCamis";
const description =
  "Consulta las opciones de envío de DosCamis, los plazos de entrega y cómo seguir tu pedido. Envío estándar gratuito y entrega exprés en 6 a 10 días laborables.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE_URL}/politica-di-spedizione`,
    languages: languages(`${SITE_URL}/politica-di-spedizione`),
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/politica-di-spedizione`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
};

export default function Page() {
  return <PoliticaSpedizionePage />;
}
