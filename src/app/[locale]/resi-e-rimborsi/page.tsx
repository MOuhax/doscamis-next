import { englishMetadata } from "@/i18n/metadata";
import ResiRimborsiPage from "@/components/ResiRimborsi/ResiRimborsiPage";

export const metadata = englishMetadata(
  "/resi-e-rimborsi",
  "Returns and refunds",
  "Request a return within 14 days of delivery for non-personalised items. Find out who pays return postage and how to request a refund.",
);

export default function Page() {
  return <ResiRimborsiPage locale="en" />;
}
