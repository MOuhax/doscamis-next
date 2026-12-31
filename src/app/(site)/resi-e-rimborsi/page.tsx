import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import ResiRimborsiPage from "@/components/ResiRimborsi/ResiRimborsiPage";
import { SITE_URL } from "@/lib/constants";

const title = "Devoluciones y reembolsos | DosCamis";
const description =
  "Tienes 14 días para solicitar una devolución de artículos sin personalizar. Consulta quién paga el envío y cómo solicitar un reembolso.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE_URL}/resi-e-rimborsi`,
    languages: languages(`${SITE_URL}/resi-e-rimborsi`),
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/resi-e-rimborsi`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
};

export default function Page() {
  return <ResiRimborsiPage />;
}
