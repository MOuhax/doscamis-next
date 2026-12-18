import { englishMetadata } from "@/i18n/metadata";
import PrivacyPolicyPage from "@/components/PrivacyPolicy/PrivacyPolicyPage";

export const metadata = englishMetadata(
  "/privacy-policy",
  "Privacy policy",
  "Learn how 2TSKits collects, uses and protects your personal information.",
);

export default function Page() {
  return <PrivacyPolicyPage locale="en" />;
}
