import { languages } from "@/i18n/routes";
import { SITE_URL } from "@/lib/constants";
import type { Metadata } from "next";
import WishlistPage from "@/components/Wishlist/WishlistPage";

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL + "/wishlist", languages: languages(SITE_URL + "/wishlist") },

  title: "Wishlist",
  description: "Review your saved products and add them to your cart.",
};

export default function Page() {
  return <WishlistPage />;
}
