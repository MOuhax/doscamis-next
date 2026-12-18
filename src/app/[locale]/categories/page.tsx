import { englishMetadata } from "@/i18n/metadata";
export const revalidate = 300;

export const metadata = englishMetadata(
  "/categories",
  "Football collections",
  "Browse football shirts, training wear and kids’ kits by collection.",
);

export { default } from "@/app/(site)/categories/page";
