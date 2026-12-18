export const locales = {
  it: { name: "Italiano", region: "it-IT", prefix: "" },
  en: { name: "English", region: "en-GB", prefix: "/en" },
} as const;

export type Locale = keyof typeof locales;
export const localeCodes = Object.keys(locales) as Locale[];
export const translatedLocales = localeCodes.filter((code) => code !== "it");

// Only localise storefront pages, including the /checkout page itself.
// Never rewrite the Shopify payment redirect or API URLs.
const storefront =
  /^\/(?:shop|products|categories|squadre|cart|wishlist|contact|faq|chi-siamo|privacy-policy|conformita-gdpr|politica-di-spedizione|resi-e-rimborsi|order-tracking|my-account|signin|signup|checkout)(?:[/?#]|$)/;

export function localPath(path: string, locale: Locale) {
  const { prefix } = locales[locale];
  if (path === "/") return prefix || "/";
  return storefront.test(path) ? prefix + path : path;
}

export function unprefixedPath(path: string) {
  for (const code of translatedLocales) {
    const { prefix } = locales[code];
    if (path === prefix || path.startsWith(prefix + "/")) return path.slice(prefix.length) || "/";
  }
  return path;
}

export function languages(url: string) {
  const target = new URL(url);
  const path = target.pathname;
  const links = { it: url, "x-default": url } as Record<Locale | "x-default", string>;
  for (const code of translatedLocales) {
    target.pathname = localPath(path, code);
    links[code] = target.href;
  }
  return links;
}
