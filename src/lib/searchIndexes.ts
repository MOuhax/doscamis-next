export type SearchLocale = "es" | "en";

// Both the browser and the indexing client must fail closed on inherited settings.
export function dosCamisIndex(locale: SearchLocale) {
  if (locale === "es" && process.env.NEXT_PUBLIC_ALGOLIA_INDEX === "doscamis_products_es") {
    return "doscamis_products_es";
  }
  if (locale === "en" && process.env.NEXT_PUBLIC_ALGOLIA_INDEX_EN === "doscamis_products_en") {
    return "doscamis_products_en";
  }
  return null;
}
