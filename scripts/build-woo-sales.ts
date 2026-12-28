// npm run catalog:woo-sales from the repo root. Reads the private CSV exports
// and current catalogue. Writes aggregate counts only, never raw order data.
import "dotenv/config";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { prisma } from "../src/lib/prismaDB";
import { HIDE_FROM_LISTINGS_TAG } from "../src/lib/listingVisibility";
import { getFilterTeam } from "../src/utils/filterTeams";
import { isKidsProduct } from "../src/utils/kids";
import { getKitType } from "../src/utils/productFacets";

// Use Python's standard CSV reader for quoted fields, multiline options and
// embedded commas. Only product names without size suffixes leave this step.
const extract = `
import collections, csv, json
with open("wp_data/orders.csv", encoding="utf-8-sig", newline="") as f:
    orders = {r["order_id"] for r in csv.DictReader(f)
              if r["status"] in ("wc-processing", "wc-completed") and float(r["total"]) > 1}
units = collections.Counter()
baskets = collections.defaultdict(list)
with open("wp_data/order_items.csv", encoding="utf-8-sig", newline="") as f:
    for row in csv.DictReader(f):
        if row["order_id"] in orders:
            title = row["item"].split(" - ")[0]
            units[title] += int(row["qty"])
            baskets[row["order_id"]].append(title)
print(json.dumps([units, list(baskets.values())]))
`;

type Counts = Map<string, number>;
function add(counts: Counts, key: string, units: number) {
  counts.set(key, (counts.get(key) ?? 0) + units);
}

function above(counts: Counts, min = 3) {
  return Object.fromEntries([...counts].filter(([, n]) => n >= min).sort((a, b) => b[1] - a[1]));
}

async function main() {
  const [items, baskets]: [Record<string, number>, string[][]] = JSON.parse(
    execFileSync("python3", ["-c", extract], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 })
  );
  const catalogue = await prisma.product.findMany({
    where: { isActive: true, NOT: { tags: { has: HIDE_FROM_LISTINGS_TAG } } },
    select: { slug: true },
  });
  const slugs = new Set(catalogue.map(product => product.slug));
  const teams: Counts = new Map();
  const kids: Counts = new Map();
  const kits: Counts = new Map();
  const products: Counts = new Map();
  for (const [title, units] of Object.entries(items)) {
    const slug = title.normalize("NFD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (slugs.has(slug)) add(products, slug, units);
    const team = getFilterTeam(title);
    if (!team) continue;
    add(teams, team, units);
    if (isKidsProduct({ title })) add(kids, team, units);
    const type = getKitType(title);
    if (type === "home" || type === "away" || type === "third") add(kits, team + "/" + type, units);
  }
  if (!teams.size || !products.size) throw new Error("No matching sales. Keeping existing data.");
  // Count each pair of teams once per order, even if it contains 3 sizes.
  const coOrders = new Map<string, Counts>();
  for (const basket of baskets) {
    const clubs = new Set(basket.flatMap(title => getFilterTeam(title) ?? []));
    for (const team of clubs) {
      const others = coOrders.get(team) ?? new Map<string, number>();
      for (const other of clubs) if (other !== team) add(others, other, 1);
      coOrders.set(team, others);
    }
  }
  const pairs = Object.fromEntries([...coOrders].map(([team, counts]) =>
    [team, Object.keys(above(counts, 10)).slice(0, 6)] as const
  ).filter(([, others]) => others.length));
  const snapshot = { teams: above(teams), kids: above(kids), kits: above(kits, 10), products: above(products), pairs };
  writeFileSync("src/get-api-data/wooSales.json", JSON.stringify(snapshot, null, 2) + "\n");
  console.log("WooCommerce sales snapshot rebuilt.");
}

main().finally(() => prisma.$disconnect());
