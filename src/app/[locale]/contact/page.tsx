import { englishMetadata } from "@/i18n/metadata";
import ContactPage from "@/components/Contact/ContactPage";

export const metadata = englishMetadata(
  "/contact",
  "Contact us",
  "Get help with your 2TSKits order, delivery or sizing.",
);

export default function Page() {
  return <ContactPage />;
}
