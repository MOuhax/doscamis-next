import type { Metadata } from "next";
import ContactPage from "@/components/Contact/ContactPage";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact the 2TSKits team for help with an order, delivery, returns, or product questions.",
};

export default function Page() {
  return <ContactPage />;
}
