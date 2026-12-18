import { englishMetadata } from "@/i18n/metadata";
export const revalidate = 60;

export const metadata = englishMetadata(
  "/shop",
  "Football shirt shop",
  "Find club and national team shirts by season, size and kit type.",
);

export { default } from "@/app/(site)/shop/page";
