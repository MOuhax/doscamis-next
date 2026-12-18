import { englishMetadata } from "@/i18n/metadata";
import ResiRimborsiPage from "@/components/ResiRimborsi/ResiRimborsiPage";

export const metadata = englishMetadata(
  "/resi-e-rimborsi",
  "Returns and refunds",
  "Find out how to request a return and which items qualify for refunds.",
);

export default function Page() {
  return <ResiRimborsiPage locale="en" />;
}
