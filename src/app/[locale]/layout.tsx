import { translatedLocales } from "@/i18n/routes";
import Storefront from "../Storefront";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return translatedLocales.map(locale => ({ locale }));
}

export default async function LocalisedLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  const language = translatedLocales.find(code => code === locale);
  if (!language) notFound();
  return <Storefront locale={language}>{children}</Storefront>;
}
