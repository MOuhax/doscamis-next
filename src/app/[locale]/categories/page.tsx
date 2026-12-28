import { englishMetadata } from "@/i18n/metadata";
export const revalidate = 300;

export const metadata = englishMetadata(
  "/categories",
  "Football collections",
  "Shop popular football collections, from Serie A and retro shirts to kids’ kits and special editions.",
);

export { default } from "@/app/(site)/categories/page";
