import { languages } from "@/i18n/routes";
import type { Metadata } from "next";
import OrderTrackingPage from "@/components/OrderTracking/OrderTrackingPage";
import { SITE_URL } from "@/lib/constants";

const title = "Seguimiento de pedidos | DosCamis";
const description =
  "Consulta el estado de tu pedido de DosCamis. Introduce el número de seguimiento para saber dónde está tu paquete.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE_URL}/order-tracking`,
    languages: languages(`${SITE_URL}/order-tracking`),
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/order-tracking`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
};

export default function Page() {
  return <OrderTrackingPage />;
}

