"use client";

export { IntlProvider } from "use-intl";
import { englishTitle, spanishTitle } from "./catalogue";
import NextLink from "next/link";
import { useLocale, useMessages } from "use-intl";
import { localPath, locales, type Locale } from "./routes";
import type messages from "./messages/es.json";

const originalTitle = (title: string) => title;

export function useCatalogue() {
  const locale = useLocale();
  return locale === "es" ? spanishTitle : locale === "en" ? englishTitle : originalTitle;
}

export function useCopy() {
  return useMessages() as typeof messages;
}

export function Link({ href, ...props }: React.ComponentProps<typeof NextLink>) {
  const locale = useLocale() as Locale;
  return <NextLink {...props} href={typeof href === "string" ? localPath(href, locale) : href} />;
}

const prices = new Map<Locale, Intl.NumberFormat>();

export function usePrice() {
  const locale = useLocale() as Locale;
  let formatter = prices.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locales[locale].region, { style: "currency", currency: "EUR" });
    prices.set(locale, formatter);
  }
  return formatter.format;
}
