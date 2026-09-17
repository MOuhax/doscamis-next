import type { CartItem } from "@/redux/features/cart-slice";

export function getPromotionDiscount(items: CartItem[]) {
  const unitPrices = items.flatMap((item) =>
    Array.from({ length: item.quantity }, () => item.price)
  );
  const freeItemCount = Math.floor(unitPrices.length / 3);

  return unitPrices
    .sort((a, b) => a - b)
    .slice(0, freeItemCount)
    .reduce((sum, price) => sum + price, 0);
}

export function getShippingTotal(_subtotalAfterDiscount: number) {
  return 0;
}
