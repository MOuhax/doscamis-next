import { englishMetadata } from "@/i18n/metadata";
import GdprPage from "@/components/Gdpr/GdprPage";

export const metadata = englishMetadata(
  "/conformita-gdpr",
  "GDPR compliance",
  "Learn about your data protection rights and how to contact us.",
);

export default function Page() {
  return <GdprPage locale="en" />;
}
