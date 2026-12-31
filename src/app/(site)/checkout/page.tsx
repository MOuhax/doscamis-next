import type { Metadata } from "next";
import { languages } from "@/i18n/routes";
import { SITE_URL } from "@/lib/constants";
import CheckoutPage from "@/components/Checkout/CheckoutPage";

export const metadata: Metadata = {
  title: "Finalizar compra | DosCamis",
  description: "Revisa tu pedido de DosCamis y continúa al pago seguro.",
  alternates: { canonical: SITE_URL + "/checkout", languages: languages(SITE_URL + "/checkout") },
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CheckoutPage />;
}
