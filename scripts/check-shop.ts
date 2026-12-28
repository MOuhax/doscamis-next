// npm run catalog:check-shop — works offline.
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { join } from "node:path";
import { buildDemand, byDemand, menuClubs, newReleases, rankCollection, shopCollectionOrder } from "../src/lib/merchandising";
import { shopCards } from "../src/lib/productCard";
import { sortNewestFirst } from "../src/lib/shopOrder";
import { getFilterTeam, getTeamIcon } from "../src/utils/filterTeams";
import { getSeasonBucket } from "../src/utils/productFacets";
import { getCurrentSeason } from "../src/utils/season";
import { isSeasonShirt, SEASON_COLLECTION } from "../src/utils/seasonCollection";
import { shopCollections } from "../src/utils/shopCollections";
import { getMenuData, getHelpMenu } from "../src/components/Header/menuData";
import { clientMessages } from "../src/i18n/messages";
import release from "./catalogue/2026-12.json";

const products = [
  { title: "Old season added today 2025/26", createdAt: new Date(4) },
  { title: "Future concept 2027/28", createdAt: new Date(3) },
  { title: "Older import 26/27", createdAt: new Date(1) },
  { title: "Newest shirt 2026/27", createdAt: new Date(2) },
  { title: "Unseasoned", createdAt: new Date(5) },
];
const ranked = sortNewestFirst(products, 2026);
assert.deepEqual(ranked, [products[3], products[2], products[1], products[0], products[4]]);
assert.equal(sortNewestFirst(products, 2027)[0], products[1]);
assert.equal(getCurrentSeason(new Date(2027, 5, 30)), 2026);
assert.equal(getCurrentSeason(new Date(2027, 6, 1)), 2027);
assert.equal(getSeasonBucket("Italia Home 2026"), "2026");
assert.equal(getSeasonBucket("Palermo 125° Anniversario 2025/26"), "2025");

for (const copy of Object.values(clientMessages)) {
  const menu = getMenuData(copy);
  assert.deepEqual(menu.flatMap(item => "path" in item ? [item.path] : []),
    ["/shop", `/categories/${SEASON_COLLECTION}`, "/categories/serie-a", "/categories/retro", "/categories/completini-bambino"]);
  assert.match(menu[1].title, /2027/);
  const sublinks = menu.flatMap(item => "submenu" in item ? item.submenu.map(link => link.path) : []);
  assert(sublinks.includes("/categories/world-cup-2026"));
  assert(sublinks.includes("/categories/2tskits-x-corteiz"));
}
assert.deepEqual(getHelpMenu(clientMessages.it, "it").submenu.map(item => item.path), ["/faq", "/contact", "/blog"]);
assert.deepEqual(getHelpMenu(clientMessages.en, "en").submenu.map(item => item.path), ["/faq", "/contact"]);
assert.deepEqual(shopCollections("Italia Home 1994", "italia-retro", "retro"), ["retro", "nazionali", "italia"]);
assert.deepEqual(shopCollections("Brasile Home 2026", "brasile", "world-cup-2026"), ["world-cup-2026", "nazionali"]);
assert.deepEqual(shopCollections("Italia Bambino", "italia-kids", "completini-bambino"), ["completini-bambino"]);
assert(!shopCollections("Palestino", "palestino", "nazionali").includes("nazionali"));
const clubSales = buildDemand(["Juventus", "Roma", "Milan", "Inter", "Napoli", "Como", "Fiorentina"]
  .map((title, i) => ({ title, slug: null, units: [20, 20, 13, 11, 5, 5, 5][i], recent: 0 })));
assert.deepEqual(menuClubs([...clubSales.teams.keys(), "Bayern"].reverse(), clubSales).slice(0, 6),
  ["Juventus", "Roma", "Milan", "Inter", "Napoli", "Como"]);
for (const date of ["26/27", "2026-27", "2026/2027"]) {
  assert(isSeasonShirt(`Napoli Home ${date}`, "serie-a"));
}
assert(!isSeasonShirt("Italia 2026", "italia"));
assert(!isSeasonShirt("Inter Miami 2027/28", "special-edition"));
assert(!isSeasonShirt("Ghana Home 26/27", "world-cup-2026"));
assert(!isSeasonShirt("Bayern 26/27", "giacche"));
assert.equal(release.filter(row => isSeasonShirt(row.season, row.category)).length, 48);

const clubNames = new Set(release.map(row => row.team));
for (const name of clubNames) {
  const club = getFilterTeam(name);
  assert(club, name);
  assertIcon(club);
}

for (const [title, team] of [
  ["Inter Miami Home", "Inter Miami"],
  ["Inter Milan 26/27", "Inter"],
  ["Bayern Monaco", "Bayern"],
  ["Boca Juniors", "Boca Juniors"],
  ["Irlanda del Nord", "Irlanda del Nord"],
  ["Ireland", "Irlanda"],
  ["USA Home", "Stati Uniti"],
  ["AC Co branded Edition Beige 24/25", "Milan"],
  ["Curaçao", "Curaçao"],
  ["FC Palestina", "Palestina"],
  ["Palestino", "Palestino"],
]) {
  assert.equal(getFilterTeam(title), team);
  assertIcon(team);
}
assert.equal(getFilterTeam("Training"), null);
assert.equal(getFilterTeam("Training", "training"), "Arsenal");

function assertIcon(name: string) {
  const src = getTeamIcon(name);
  assert(src && statSync(join("public", src)).size > 0, name);
}

console.log(`Season ordering, team aliases and all ${clubNames.size} release clubs passed.`);

const now = Date.UTC(2026, 11, 27);
const shirt = (title: string, slug: string, age = 7, quantity = 1, category = "serie-a") => ({
  title, slug, id: slug, category: { slug: category }, quantity,
  createdAt: new Date(now - age * 86_400_000),
});
const juve = shirt("Juventus Third 26/27", "juve-third", 10);
const juveCopy = shirt("Juventus Maglia Terza 2026/27", "juve-third-copy", 10);
const inter = shirt("Inter Milan Home 26/27", "inter-home");
const unknown = shirt("Iraq Home 26/27", "iraq", 0);
const old = shirt("Juventus Away 26/27", "juve-away", 50);
const retro = shirt("Juventus Home 2004/05", "juve-retro", 1, 1, "retro");
const unavailable = shirt("Milan Home 26/27", "milan-home", 0, 0);
const youth = shirt("Roma Youth Home 26/27", "roma-youth");
const goalkeeper = shirt("Napoli Maglia Portiere 26/27", "napoli-gk");
const historyOnly = buildDemand([]);
const romaTraining = shirt("AS Roma Maglia Allenamento 2026/27", "roma-training", 0);
const romaHome = shirt("AS Roma Home 26/27", "roma-home", 60);
assert.deepEqual(byDemand([romaTraining, romaHome], historyOnly, 2026), [romaHome, romaTraining]);
assert.deepEqual(newReleases([romaTraining], historyOnly, now), []);
const vicenza = ["Home", "Away", "Third", "Fourth", "Christmas"]
  .map((kit, i) => shirt(`L.R. Vicenza Maglia ${kit} 2026/27`, "vicenza-" + kit, 5 - i));
assert.deepEqual(rankCollection([...vicenza].reverse(), historyOnly, now), vicenza);
const [vicenzaHome, , vicenzaThird] = vicenza;
assert.equal(byDemand(vicenza, buildDemand([{ ...vicenzaThird, units: 1, recent: 0 }]), 2026)[0], vicenzaThird);
assert.equal(byDemand(vicenza, historyOnly, 2026)[0], vicenzaHome);
const orders = buildDemand([
  { ...inter, units: 5, recent: 4 },
  { ...juve, units: 3, recent: 0 },
  { ...unavailable, units: 90, recent: 80 },
]);
assert.equal(orders.products.get(inter.slug), 9);
assert.equal(byDemand([unknown, juve, unavailable], historyOnly, 2026)[0], juve);
assert.equal(byDemand([unknown, juve, unavailable, inter], orders, 2026)[0], inter);
const candidates = [unknown, inter, juve, juveCopy, old, retro, unavailable, youth, goalkeeper];
const fresh = newReleases(candidates, orders, now);
assert.deepEqual(new Set(fresh), new Set([juve, inter]));
assert.equal(fresh.length, 2);
assert.deepEqual(newReleases([unknown, old, unavailable, youth, retro, goalkeeper], historyOnly, now), []);
const rising = shirt("PSV Eindhoven Away 26/27", "psv-new");
const evidence = buildDemand([{ title: "PSV Eindhoven Home 25/26", slug: null, units: 3, recent: 0 }]);
assert.deepEqual(newReleases([rising], historyOnly, now), []);
assert.deepEqual(newReleases([rising], evidence, now), [rising]);

const grid = rankCollection(candidates, orders, now);
assert.equal(grid[0], inter);
assert.equal(grid.at(-1), unavailable);
assert.equal(grid.at(-2), juveCopy);
assert.equal(grid.length, candidates.length);
assert.deepEqual(new Set(grid), new Set(candidates));
const leaders = ["Juventus", "Roma", "Milan", "Inter", "Real Madrid", "Barcelona", "Napoli", "Como"]
  .map(team => shirt(team + " Home 26/27", team, 80));
const paid = buildDemand(leaders.map(product => ({ ...product, units: 10, recent: 10 })));
const interAway = shirt("Inter Away 26/27", "inter-away");
const mixed = rankCollection([...leaders, rising, unknown, juve, inter, interAway], paid, now);
assert(mixed.slice(0, 6).every(item => leaders.includes(item)));
assert.deepEqual(new Set(mixed.slice(6, 8)), new Set([juve, interAway]));

const cards = shopCards([inter, shirt("Inter bambino", "kids", 2, 1, "completini-bambino")].map(item => ({
  ...item, price: 30, reviews: 0,
  productVariants: [{ size: "Default", color: "", image: null, isDefault: true }],
})));
assert.deepEqual(cards[0].sizes, ["S", "M", "L", "XL", "XXL"]);
assert.deepEqual(cards[1].sizes, ["16", "18", "20", "22", "24", "26", "28"]);
assert(!("units" in cards[0]) && !("recent" in cards[0]));
console.log("Sales priority, stock, release eligibility, duplicate designs and size filters passed.");

const offsets = shopCollectionOrder(grid, orders, now);
assert.deepEqual(offsets.retro.map(i => grid[i]), [retro]);
assert.deepEqual(offsets["serie-a"].map(i => grid[i]), rankCollection(
  grid.filter(item => item.category.slug === "serie-a" && item !== youth), orders, now,
));
assert(!offsets[SEASON_COLLECTION].includes(grid.indexOf(youth)));
console.log("Shop collection shortcuts match their dedicated pages.");
