import { faqMessages } from "@/i18n/messages";
import { englishMetadata } from "@/i18n/metadata";
import FaqPage from "@/components/Faq/FaqPage";

export const metadata = englishMetadata(
  "/faq",
  "Frequently asked questions",
  "Find answers about payments, shipping, returns and orders.",
);

export default function Page() {
  return <FaqPage messages={faqMessages.en} />;
}
