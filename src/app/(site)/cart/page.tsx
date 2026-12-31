import { languages } from "@/i18n/routes";
import { SITE_URL } from "@/lib/constants";
import type { Metadata } from "next";
import CartPage from "@/components/Cart/CartPage";

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL + "/cart", languages: languages(SITE_URL + "/cart") },

  title: "Cesta | DosCamis",
  description: "Revisa los productos de tu cesta.",
};

export default function Page() {
  return <CartPage />;
}
