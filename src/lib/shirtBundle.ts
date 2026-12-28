import type { CartItem } from "../redux/features/cart-slice";
import { getFilterTeam } from "../utils/filterTeams";
import { getPromotionDiscount, getPromotionProgress } from "./commerce";
import { getBlackFridayTierStatus } from "./blackFriday";
import { getPatchBySlug, MAX_PATCHES_PER_ITEM, PATCH_PRICE, type ProductPatch } from "./patches";

export type ShirtChoice = { id: string; size: string; name: string; number: string; patches?: string[] };

export function resolvePatches(slugs: unknown): ProductPatch[] {
  if (!Array.isArray(slugs)) return [];
  return [...new Set(slugs)].slice(0, MAX_PATCHES_PER_ITEM)
    .map(getPatchBySlug).filter((patch): patch is ProductPatch => Boolean(patch));
}

type Shirt = {
  id: string; slug: string; title: string; image: string;
  discountedPrice?: number | null; price: number; quantity: number;
};

// Use the same line format for each individually configured shirt. Different
// sizes, printing or patches must remain distinct when the shopper adds them.
export function shirtLine(
  shirt: Shirt, choice: ShirtChoice, quantity = 1, patches: ProductPatch[] = []
) {
  const { size } = choice;
  const name = choice.name.trim();
  const number = choice.number.trim();
  const suffix = [size, name, number, ...patches.map(p => p.slug).sort()].filter(Boolean).join("-");
  const basePrice = shirt.discountedPrice ?? shirt.price;
  return {
    id: `${shirt.id}-${suffix}`,
    productId: shirt.id,
    name: shirt.title,
    price: basePrice + patches.length * PATCH_PRICE,
    basePrice, quantity, currency: "eur",
    image: shirt.image,
    slug: shirt.slug,
    availableQuantity: shirt.quantity,
    color: "", size,
    attribute: { ...(name && { name }), ...(number && { number }) },
    patches,
  } satisfies CartItem;
}

type Titled = { title: string; slug: string };

// Reorder the suggestions around the shirts already chosen. In 7,309 past orders
// with three designs, two shirts of one team were followed by a third of that team
// 61% of the time. After two different teams, only 18% repeated either one.
export function arrangePicks<T extends Titled>(current: Titled, items: T[], chosen: Titled[], limit = 10): T[] {
  const teamOf = (item: Titled) => getFilterTeam(item.title, item.slug);
  const team = teamOf(current);
  if (!team || !chosen.length) return items.slice(0, limit);
  const teams = new Set(chosen.map(teamOf));
  const own = items.filter(item => teamOf(item) === team);
  const others = items.filter(item => teamOf(item) !== team);
  if (teams.size === 1 && teams.has(team)) return [...own, ...others].slice(0, limit);
  const fresh = others.filter(item => !teams.has(teamOf(item)));
  const repeats = others.filter(item => teams.has(teamOf(item)));
  return [...fresh.slice(0, 4), ...own.slice(0, 1), ...fresh.slice(4), ...repeats, ...own.slice(1)].slice(0, limit);
}

// Preview the incremental price only. Existing free shirts are already
// reflected in the customer's cart and must never be subtracted twice.
export function previewBundle(cart: CartItem[], draft: CartItem[]) {
  const together = [...cart, ...draft];
  const { shirtCount, freeShirtCount, shirtsUntilNextFree } = getPromotionProgress(together);
  const selected = draft.reduce((n, line) => n + line.quantity, 0);
  const subtotal = draft.reduce((sum, line) => sum + Math.round(line.price * 100) * line.quantity, 0);
  const saving = Math.round(getPromotionDiscount(together) * 100) - Math.round(getPromotionDiscount(cart) * 100);
  const { activeTier, nextTier } = getBlackFridayTierStatus(shirtCount);
  return {
    selected, inCart: shirtCount - selected, shirtCount, freeShirtCount,
    subtotal: subtotal / 100, saving: saving / 100, addedCost: (subtotal - saving) / 100,
    missing: shirtsUntilNextFree,
    active: activeTier, target: nextTier,
  };
}

export type BundlePreview = ReturnType<typeof previewBundle>;

// Steps for the cart's progress bar. It stops at the next tier, so the goal stays
// close, and starts again after 7 shirts because the offer repeats from there.
export function offerSteps(shirtCount: number) {
  const done = shirtCount === 0 ? 0 : (shirtCount - 1) % 7 + 1;
  const goal = done < 3 ? 3 : done < 5 ? 5 : 7;
  return Array.from({ length: goal }, (_, i) => ({ done: i < done, free: [3, 5, 7].includes(i + 1) }));
}

// A size choice and free printing do not change the price of the next shirt.
export function nextShirtCost(lines: CartItem[], price: number) {
  const extra = { id: "preview", name: "", quantity: 1, price };
  return previewBundle(lines, [extra]).addedCost;
}
