import { languages } from "@/i18n/routes";
import { SITE_URL } from "@/lib/constants";
import type { Metadata } from "next";
import { Suspense } from "react";
import AccountPage from "@/components/Account/AccountPage";

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL + "/my-account", languages: languages(SITE_URL + "/my-account") },
  title: "Mi cuenta",
  description: "Inicia sesión o crea tu cuenta de DosCamis.",
};

export default function Page() {
  return <Suspense><AccountPage /></Suspense>;
}

