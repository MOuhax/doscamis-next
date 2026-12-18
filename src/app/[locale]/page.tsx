import { englishOffer } from "@/i18n/catalogue";
import { englishMetadata } from "@/i18n/metadata";
import Home from "@/components/Home";

export const metadata = englishMetadata(
  "",
  "Football shirts 2026/27 – Serie A and national teams",
  `Shop 2026/27 football shirts from Serie A, the Premier League and national teams, plus retro favourites. ${englishOffer}`,
);

export default function Page() {
  return <Home locale="en" />;
}
