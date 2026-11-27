// Products with this tag stay live and searchable but are left out of the shop, category and
// team grids. Used for player-name shirts: shoppers customize the plain shirt instead, and
// dozens of near-identical player versions made the grids long to scroll. Set from the admin
// product form's tags field.
export const HIDE_FROM_LISTINGS_TAG = "hide-from-listings";

export function isListed(product: { tags: string[] }) {
  return !product.tags.includes(HIDE_FROM_LISTINGS_TAG);
}
