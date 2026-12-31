import { languages } from "@/i18n/routes";
import { SITE_URL } from "@/lib/constants";
import type { Metadata } from "next";
import WishlistPage from "@/components/Wishlist/WishlistPage";

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL + "/wishlist", languages: languages(SITE_URL + "/wishlist") },

  title: "Favoritos",
  description: "Consulta los productos que has guardado y añádelos a la cesta.",
};

export default function Page() {
  return <WishlistPage />;
}
