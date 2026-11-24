// Black Friday tiers as shown to shoppers. The discount itself is computed in
// src/lib/commerce.ts (and by the Shopify automatic discount).
export const BLACK_FRIDAY_TIERS = [
  { take: 3, pay: 2 },
  { take: 5, pay: 3 },
  { take: 7, pay: 4 },
] as const;

export const shirtsLabel = (count: number) => `${count} ${count === 1 ? "maglia" : "maglie"}`;

export function getBlackFridayTierStatus(shirtsInCart: number) {
  const activeTier = [...BLACK_FRIDAY_TIERS].reverse().find((tier) => shirtsInCart >= tier.take);
  const nextTier = BLACK_FRIDAY_TIERS.find((tier) => shirtsInCart < tier.take);
  return { activeTier, nextTier, missing: nextTier ? nextTier.take - shirtsInCart : 0 };
}
