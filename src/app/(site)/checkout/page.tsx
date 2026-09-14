import type { Metadata } from "next";
import CheckoutPage from "@/components/Checkout/CheckoutPage";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your 2TSKits order securely.",
};

export default function Page() {
  return <CheckoutPage />;
}
