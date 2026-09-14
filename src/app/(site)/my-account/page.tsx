import type { Metadata } from "next";
import { Suspense } from "react";
import AccountPage from "@/components/Account/AccountPage";

export const metadata: Metadata = { title: "My Account", description: "Sign in to or create your 2TSKits account." };

export default function Page() {
  return <Suspense><AccountPage /></Suspense>;
}

