import type { Metadata } from "next";
import CartPage from "@/components/Cart/CartPage";

export const metadata: Metadata = {
  title: "Cart",
  description: "Review the products in your shopping cart.",
};

export default function Page() {
  return <CartPage />;
}
