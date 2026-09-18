import type { Metadata } from "next";
import ChiSiamoPage from "@/components/ChiSiamo/ChiSiamoPage";

export const metadata: Metadata = {
  title: "Chi Siamo | 2TSKits",
  description:
    "Scopri 2TSKits: maglie da calcio di qualità, prezzi onesti, +5000 clienti soddisfatti e supporto dedicato via WhatsApp e Instagram.",
  alternates: {
    canonical: "/chi-siamo",
  },
  openGraph: {
    title: "Chi Siamo | 2TSKits",
    description:
      "La casa delle maglie fatta da tifosi: qualità controllata, promo 3×2 e assistenza vera.",
    type: "website",
    locale: "it_IT",
  },
};

export default function Page() {
  return <ChiSiamoPage />;
}
