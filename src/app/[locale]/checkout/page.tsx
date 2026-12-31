import { englishMetadata } from "@/i18n/metadata";

export const metadata = {
  ...englishMetadata("/checkout", "Checkout", "Complete your DosCamis order securely."),
  robots: { index: false, follow: false },
};

export { default } from "@/app/(site)/checkout/page";
