import type { CartItem } from "@/redux/features/cart-slice";

export const PROMOTION_GROUP_SIZE = 3;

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
  const freeShirtCount = Math.floor(shirtCount / PROMOTION_GROUP_SIZE);
  const remainder = shirtCount % PROMOTION_GROUP_SIZE;

  return {
    shirtCount,
    freeShirtCount,
    shirtsUntilNextFree: remainder === 0 ? PROMOTION_GROUP_SIZE : PROMOTION_GROUP_SIZE - remainder,
  };
}

export function getPromotionDiscount(items: CartItem[]) {
  const unitPrices = items.flatMap((item) =>
    Array.from({ length: item.quantity }, () => item.basePrice ?? item.price)
  );
  const freeItemCount = Math.floor(unitPrices.length / PROMOTION_GROUP_SIZE);

  return unitPrices
    .sort((a, b) => a - b)
    .slice(0, freeItemCount)
    .reduce((sum, price) => sum + price, 0);
}

export function getShippingTotal(_subtotalAfterDiscount: number) {
  return 0;
}
