// Read-only. The catalogue can show what's absent, not whether a club has released it.
import "dotenv/config";
import { prisma } from "../src/lib/prismaDB";
import { isListed } from "../src/lib/listingVisibility";
import { getTeamDisplayName } from "../src/lib/teamSeo";
import { getClub } from "../src/utils/clubs";
import { getPairKey, isKidsProduct } from "../src/utils/kids";
import { getCurrentSeason, getShirtSeason, formatSeason } from "../src/utils/season";
import { getKitType } from "../src/utils/productFacets";

const season = Number(process.argv[2] ?? getCurrentSeason());
const kits = ["home", "away", "third"] as const;

async function main() {
  if (!Number.isInteger(season) || season < 2000 || season > 2099) throw new Error("Use the starting year, e.g. 2026");
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { title: true, tags: true, category: { select: { slug: true } } },
  });
  const clubs = new Map<string, { adult: Set<string>; kids: Set<string> }>();
  for (const product of products.filter(isListed)) {
    const { title } = product;
    const club = getClub(title);
    if (!club) continue;
    const group = clubs.get(club) ?? { adult: new Set<string>(), kids: new Set<string>() };
    clubs.set(club, group);
    if (getShirtSeason(title) !== season) continue;
    const kit = getKitType(title);
    if (!kit || kit === "training" || /\b(fourth|quarta)\b/i.test(title)) continue;
    // Count colour variants as coverage here. Keep the actual adult/kids switch stricter.
    const plain = title.replace(/\b(acr|l\.r\.|2 stelle|neon|ner[ao]|bianc[ao]|verd[ei]|giall[ao]|arancio|ross[ao]|viola|blu|rosa|ucl)(?=\s|$)/gi, " ");
    const key = getPairKey(plain);
    if (!key || key !== getPairKey(`${getTeamDisplayName(club)} ${kit} ${formatSeason(season)}`)) continue;
    group[isKidsProduct(product) ? "kids" : "adult"].add(kit);
  }
  const entries = [...clubs].sort(([a], [b]) => a.localeCompare(b));
  console.log(`${formatSeason(season)} • ${products.length} active products • ${entries.length} clubs with listed products`);
  console.log("Check adult versions first (matching kids shirt on sale):");
  for (const [club, { adult, kids }] of entries) {
    const missing = [...kids].filter(kit => !adult.has(kit));
    if (missing.length) console.log(club, missing.join(", "));
  }
  console.log("Other possible adult gaps for clubs with at least one current shirt:");
  for (const [club, { adult, kids }] of entries) {
    const missing = kits.filter(kit => !adult.has(kit) && !kids.has(kit));
    if (adult.size && missing.length) console.log(club, missing.join(", "));
  }
  console.log("No matching plain current shirts. Verify season, release and title variants before importing.");
  console.log(entries.filter(([, group]) => !group.adult.size && !group.kids.size).map(([club]) => club).join(", "));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
