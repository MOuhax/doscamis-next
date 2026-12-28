import { getCurrentSeason, getShirtSeason } from "../utils/season";

type Product = { title: string; createdAt: Date };

// Current kits lead even when a concept shirt carries a future season.
// Within each season, use the import date so edits and sales never bump old shirts up.
export function sortNewestFirst<T extends Product>(products: T[], currentSeason = getCurrentSeason()): T[] {
  return products
    .map(product => ({ product, season: getShirtSeason(product.title) }))
    .sort((a, b) =>
      Number(b.season === currentSeason) - Number(a.season === currentSeason) ||
      b.season - a.season ||
      b.product.createdAt.getTime() - a.product.createdAt.getTime()
    )
    .map(({ product }) => product);
}
