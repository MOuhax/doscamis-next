import { contactDelivery } from "@/lib/contactDelivery";
import { englishMetadata } from "@/i18n/metadata";
import ContactPage from "@/components/Contact/ContactPage";

export const metadata = englishMetadata(
  "/contact",
  "Contact us",
  "Get help with your DosCamis order, delivery or sizing.",
);

export default function Page() {
  return <ContactPage formEnabled={contactDelivery().available} />;
}
