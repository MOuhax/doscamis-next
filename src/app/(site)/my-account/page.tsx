import type { Metadata } from "next";
import { Suspense } from "react";
import AccountPage from "@/components/Account/AccountPage";

export const metadata: Metadata = { title: "Il Mio Account", description: "Accedi o crea il tuo account 2TSKits." };

export default function Page() {
  return <Suspense><AccountPage /></Suspense>;
}

