// npm run catalog:check-product — no database or browser session required.
import assert from "node:assert/strict";
import { buildDemand, bundlePicks } from "../src/lib/merchandising";
import { getPromotionDiscount } from "../src/lib/commerce";
import { getPatchBySlug, PATCH_PRICE } from "../src/lib/patches";
import { arrangePicks, nextShirtCost, offerSteps, previewBundle, resolvePatches, shirtLine } from "../src/lib/shirtBundle";

const product = {
  title: "AS Roma Third 26/27", id: "roma", slug: "roma-third", price: 34.99,
  discountedPrice: 29.99, image: "/front.jpg", quantity: 30,
};
const choice = { id: product.id, size: "L", name: " ROSSI ", number: "10" };
const shirt = shirtLine(product, choice);
const retro = shirtLine({ ...product, id: "retro", discountedPrice: null }, { ...choice, id: "retro" });
const patches = [getPatchBySlug("serie-a-2024-25")!, getPatchBySlug("scudetto")!];
const printed = shirtLine(product, choice, 1, patches);
assert.equal(printed.id, "roma-L-ROSSI-10-scudetto-serie-a-2024-25");
assert.equal(printed.basePrice, 29.99);
assert.deepEqual(printed.attribute, { name: "ROSSI", number: "10" });
assert.notEqual(shirtLine(product, { ...choice, size: "M" }).id, shirt.id);

for (const [quantity, price, target, missing] of [
  [1, 29.99, 3, 2], [2, 59.98, 3, 1], [3, 59.98, 5, 2], [4, 89.97, 5, 1],
  [5, 89.97, 7, 2], [6, 119.96, 7, 1], [7, 119.96, undefined, 3], [10, 179.94, undefined, 2],
] as const) {
  const preview = previewBundle([], [{ ...shirt, quantity }]);
  assert.equal(preview.addedCost, price);
  assert.equal(preview.missing, missing);
  assert.equal(preview.target?.take, target);
}
assert.equal(nextShirtCost([shirt, printed], 29.99), 0);
assert.equal(nextShirtCost([shirt, printed], 34.99), 5);
assert.equal(nextShirtCost([shirt, shirt, shirt, retro], 29.99), 0);
assert.equal(previewBundle([shirt, shirt, shirt], [shirt, shirt]).addedCost, 29.99);
assert.equal(previewBundle([retro, retro], [shirt]).addedCost, 0);
assert.equal(previewBundle([retro, retro], [printed]).addedCost, PATCH_PRICE * 2);
assert.deepEqual(resolvePatches(["serie-a-2024-25", "scudetto", "scudetto", "unknown"]), patches);
assert.deepEqual(resolvePatches(undefined), []);
// Each gift on the cart's progress bar must be a real free shirt.
for (let n = 1; n <= 30; n++) {
  const free = (count: number) => previewBundle([], [{ ...shirt, quantity: count }]).freeShirtCount;
  const steps = offerSteps(n);
  const done = steps.filter(step => step.done).length;
  steps.forEach((step, i) => assert.equal(free(n - done + i + 1) - free(n - done + i), Number(step.free)));
}
// An extra lower-priced shirt can change which earlier item qualifies as free.
assert.equal(previewBundle([retro, retro, retro], [shirt]).addedCost, 34.99);
for (let n = 0; n <= 12; n++) {
  const cart = Array.from({ length: n }, (_, i) => i % 2 ? retro : printed);
  const net = (lines: typeof cart) => Math.round(100 * (
    lines.reduce((total, item) => total + item.price * item.quantity, 0) - getPromotionDiscount(lines)
  ));
  for (const draft of [[printed], [shirt, retro], [{ ...printed, quantity: 3 }, shirt]]) {
    assert.equal(previewBundle(cart, draft).addedCost, (net([...cart, ...draft]) - net(cart)) / 100);
  }
}

const item = (title: string, slug: string, category = "serie-a", quantity = 1) =>
  ({ title, slug, category: { slug: category }, quantity, createdAt: new Date(0) });
const kids = item("AS Roma Maglia Bambino Home 2026/27", "bambino", "completini-bambino");
const otherKids = item("Juventus Kids Third 26/27", "kids", "completini-bambino");
const juve = item("Juventus Third 26/27", "juve");
const candidates = [
  item("Maglia Roma Terza 2026/27", "duplicate"), item("Roma Home 26/27", "sold", "serie-a", 0),
  item("AS Roma Away 26/27", "away"), item("AC Milan Home 26/27", "milan"),
  item("AS Roma Training 26/27", "training"), item("AS Roma Home 92/93", "classic", "retro"),
  item("Juventus Away 26/27", "juve-away"), kids, otherKids, juve,
];
const demand = buildDemand([{ ...juve, units: 9, recent: 6 }]);
assert.deepEqual(bundlePicks(product, candidates, demand).map(p => p.slug),
  ["away", "juve", "milan", "classic", "juve-away"]);
const pool = [
  item("AS Roma Away 26/27", "own-1"), item("Juventus Third 26/27", "juve"), item("AC Milan Home 26/27", "milan"),
  item("AS Roma Home 26/27", "own-2"), item("Barcelona Home 26/27", "barca"), item("AS Roma Home 92/93", "own-3"),
];
const arranged = (chosen: { title: string; slug: string }[], limit?: number) => arrangePicks(product, pool, chosen, limit).map(p => p.slug);
assert.deepEqual(arranged([], 4), ["own-1", "juve", "milan", "own-2"]);
// Same team twice: more of that team first. Mixed teams: new teams first.
assert.deepEqual(arranged([{ title: "AS Roma Fourth 26/27", slug: "x" }]), ["own-1", "own-2", "own-3", "juve", "milan", "barca"]);
assert.deepEqual(arranged([{ title: "Juventus Home 26/27", slug: "x" }]), ["milan", "barca", "own-1", "juve", "own-2", "own-3"]);
assert.deepEqual(arrangePicks({ title: "Training kit", slug: "z" }, pool, [pool[0]]), pool);
assert.deepEqual(bundlePicks(kids, candidates, demand), [otherKids]);
console.log("Verified product bundles, sizes, mixed prices, patches, tier progress and recommendations.");
