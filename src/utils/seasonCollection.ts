import { KIDS_CATEGORY_SLUG } from "./kids";

export const SEASON_COLLECTION = "stagione-2027";

export function defaultCollectionSort(slug: string) {
  return slug === SEASON_COLLECTION ? "newest" : "popular";
}

// The 2027 edit features adult 26/27 shirts. Keep the World Cup in its own
// collection, including tournament kits that also carry the 26/27 date.
export function isSeasonShirt(title: string, categorySlug?: string | null) {
  return categorySlug !== KIDS_CATEGORY_SLUG &&
    categorySlug !== "world-cup-2026" &&
    categorySlug !== "giacche" &&
    /\b(?:20)?26\s*[-/]\s*(?:20)?27\b/.test(title);
}
