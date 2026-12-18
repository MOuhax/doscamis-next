import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import OrderTrackingPage from "@/components/OrderTracking/OrderTrackingPage";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Traccia Ordine | 2TSKits",
  description:
    "Controlla lo stato del tuo ordine 2TSKits. Inserisci il numero di tracking per seguire la spedizione in tempo reale.",
  alternates: {
    canonical: `${SITE_URL}/order-tracking`,
    languages: languages(`${SITE_URL}/order-tracking`),
  },
  openGraph: {
    title: "Traccia Ordine | 2TSKits",
    description: "Traccia la spedizione del tuo ordine 2TSKits in tempo reale.",
    url: `${SITE_URL}/order-tracking`,
    siteName: "2TSKits",
    type: "website",
    locale: "it_IT",
  },
};

export default function Page() {
  return <OrderTrackingPage />;
}

