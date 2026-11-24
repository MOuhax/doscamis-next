import type { CartItem } from "@/redux/features/cart-slice";

// Black Friday tiers: buy 3 pay 2, buy 5 pay 3, buy 7 pay 4.
const PROMOTION_BUNDLES = [
  { size: 3, free: 1 },
  { size: 5, free: 2 },
  { size: 7, free: 3 },
] as const;

// Most free shirts reachable by splitting the cart into bundles.
export function getFreeShirtCount(shirtCount: number) {
  const best = new Array<number>(shirtCount + 1).fill(0);
  for (let n = 1; n <= shirtCount; n++) {
    best[n] = best[n - 1];
    for (const bundle of PROMOTION_BUNDLES) {
      if (n >= bundle.size) best[n] = Math.max(best[n], best[n - bundle.size] + bundle.free);
    }
  }
  return best[shirtCount];
}

export function getShirtSubtotal(items: CartItem[]) {
  return items.reduce(
    (total, item) => total + (item.basePrice ?? item.price) * item.quantity,
    0,
  );
}

export function getPatchAddonTotal(items: CartItem[]) {
  return items.reduce(
    (total, item) => total + Math.max(0, item.price - (item.basePrice ?? item.price)) * item.quantity,
    0,
  );
}

export function getPromotionProgress(items: CartItem[]) {
  const shirtCount = items.reduce((total, item) => total + item.quantity, 0);
  const freeShirtCount = getFreeShirtCount(shirtCount);
  let shirtsUntilNextFree = 1;
  while (getFreeShirtCount(shirtCount + shirtsUntilNextFree) === freeShirtCount) shirtsUntilNextFree++;

  return { shirtCount, freeShirtCount, shirtsUntilNextFree };
}

export function getPromotionDiscount(items: CartItem[]) {
  const unitPrices = items.flatMap((item) =>
    Array.from({ length: item.quantity }, () => item.basePrice ?? item.price)
  );
  const freeItemCount = getFreeShirtCount(unitPrices.length);

  return unitPrices
    .sort((a, b) => a - b)
    .slice(0, freeItemCount)
    .reduce((sum, price) => sum + price, 0);
}

export function getShippingTotal(_subtotalAfterDiscount: number) {
  return 0;
}
