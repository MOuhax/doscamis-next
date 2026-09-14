import type { Metadata } from "next";
import WishlistPage from "@/components/Wishlist/WishlistPage";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Review your saved products and add them to your cart.",
};

export default function Page() {
  return <WishlistPage />;
}
