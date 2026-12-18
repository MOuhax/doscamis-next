import { englishMetadata } from "@/i18n/metadata";
import PoliticaSpedizionePage from "@/components/PoliticaSpedizione/PoliticaSpedizionePage";

export const metadata = englishMetadata(
  "/politica-di-spedizione",
  "Shipping policy",
  "Check shipping options, delivery times and tracking for your order.",
);

export default function Page() {
  return <PoliticaSpedizionePage locale="en" />;
}
