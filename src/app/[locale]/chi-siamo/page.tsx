import { englishMetadata } from "@/i18n/metadata";
import ChiSiamoPage from "@/components/ChiSiamo/ChiSiamoPage";

export const metadata = englishMetadata(
  "/chi-siamo",
  "About us",
  "Meet the football fans behind DosCamis and learn how we select our shirts.",
);

export default function Page() {
  return <ChiSiamoPage locale="en" />;
}
