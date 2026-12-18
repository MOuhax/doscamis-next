import { englishOffer } from "@/i18n/catalogue";
import { englishMetadata } from "@/i18n/metadata";
export const revalidate = 300;

export const metadata = englishMetadata(
  "/squadre",
  "Football shirts by team",
  `Find home, away and third shirts for your favourite club. ${englishOffer}`,
);

export { default } from "@/app/(site)/squadre/page";
