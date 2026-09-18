import type { Metadata } from "next";
import ContactPage from "@/components/Contact/ContactPage";

export const metadata: Metadata = {
  title: "Contattaci",
  description:
    "Contatta il team 2TSKits per assistenza su ordini, consegne, resi o domande sui prodotti.",
};

export default function Page() {
  return <ContactPage />;
}
