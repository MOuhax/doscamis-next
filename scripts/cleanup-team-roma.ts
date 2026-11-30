// Roma team page cleanup (Nov 2026): one product per shirt, simple English titles.
// Duplicates, Youth/Women's copies and player-name shirts are deactivated (never deleted, so
// order history stays) and their slugs 301 to the product we keep via src/data/product-redirects.json.
// Kept products are retitled; slugs don't change. Duplicates were picked by comparing photos.
// Dry run by default; pass --apply to write.
import { config } from "dotenv";
import { readFileSync, writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

config({ quiet: true });

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const apply = process.argv.includes("--apply");
const REDIRECTS_FILE = "src/data/product-redirects.json";

const HOME_2627 = "roma-home-26-27";
const AWAY_2627 = "roma-26-27-away";
const THIRD_2627 = "as-roma-26-27-ucl-third-jersey-by-adidas-rv7032361";
const HOME_2526 = "2025-2026-as-roma-home-shirt";
const AWAY_2526 = "roma-25-26-away";
const KIDS_HOME_2526 = "kit-bambini-25-26-roma-home";

const retire: Record<string, string> = {
  // Same shirt listed twice (incl. Champions League / Europa League patch copies)
  "as-roma-26-27-home-jersey-by-adidas-a1132255": HOME_2627,
  "as-roma-maglia-match-home-2026-27": HOME_2627,
  "as-roma-26-27-ucl-home-jersey-by-adidas-rv7032358": HOME_2627,
  "as-roma-26-27-away-jersey-by-adidas-a1134744": AWAY_2627,
  "as-roma-26-27-ucl-away-jersey-by-adidas-rv7032360": AWAY_2627,
  "roma-25-26-home-jersey-by-adidas-a1116784": HOME_2526,
  "roma-25-26-home": HOME_2526,
  "roma-25-26-uel-home-jersey-by-adidas-rv7026715": HOME_2526,
  "roma-25-26-away-jersey-by-adidas-rv7026716": AWAY_2526,
  "roma-25-26-away-jersey-by-adidas-a1116786": AWAY_2526,
  "kit-calcio-bambino-as-roma-casa-2025-2026": KIDS_HOME_2526,
  "as-roma-completino-bambino-home-2025-26": KIDS_HOME_2526,
  "as-roma-completino-bambino-away-2024-25": "kit-calcio-bambino-as-roma-trasferta-2024-2025",
  "kit-calcio-bambino-roma-2024-25": "kit-calcio-bambino-roma-casa-2024-25",
  // Youth copies
  "as-roma-26-27-youth-home-jersey-by-adidas-a1132300": HOME_2627,
  "as-roma-26-27-youth-away-jersey-by-adidas-a1134881": AWAY_2627,
  "as-roma-26-27-youth-third-jersey-by-adidas-a1134880": THIRD_2627,
  "as-roma-26-27-ucl-youth-home-jersey-by-adidas-rv7032398": HOME_2627,
  "as-roma-26-27-ucl-youth-third-jersey-by-adidas-rv7032399": THIRD_2627,
  "roma-25-26-youth-home-jersey-by-adidas-a1117204": KIDS_HOME_2526,
  "roma-25-26-youth-uel-home-jersey-by-adidas-rv7026720": KIDS_HOME_2526,
  // Player names
  "as-roma-maglia-dybala-home-2026-27": HOME_2627,
  "as-roma-maglia-malen-home-2026-27": HOME_2627,
  "as-roma-maglia-dybala-away-2026-27": AWAY_2627,
  "as-roma-maglia-malen-away-2026-27": AWAY_2627,
};

const titles: Record<string, string> = {
  // 2026/27
  [HOME_2627]: "AS Roma Home 26/27",
  [AWAY_2627]: "AS Roma Away 26/27",
  [THIRD_2627]: "AS Roma Third 26/27",
  "as-roma-maglia-home-maniche-lunghe-2026-27": "AS Roma Home Long Sleeve 26/27",
  "as-roma-maglia-home-limited-edition-2026-27": "AS Roma Home No Sponsor Limited Edition 26/27",
  "as-roma-maglia-away-limited-edition-2026-27": "AS Roma Away No Sponsor Limited Edition 26/27",
  // 2025/26
  [HOME_2526]: "AS Roma Home 25/26",
  [AWAY_2526]: "AS Roma Away 25/26",
  "25-26-roma-third": "AS Roma Third 25/26",
  [KIDS_HOME_2526]: "AS Roma Kids Kit Home 25/26",
  "kit-calcio-bambino-as-roma-trasferta-2025-2026": "AS Roma Kids Kit Away 25/26",
  "kit-calcio-bambino-as-roma-terza-2025-2026": "AS Roma Kids Kit Third 25/26",
  // 2024/25
  "maglia-roma-24-25": "AS Roma Home 24/25",
  "maglia-roma-trasferta-24-25": "AS Roma Away 24/25",
  "kit-calcio-bambino-roma-casa-2024-25": "AS Roma Kids Kit Home 24/25",
  "kit-calcio-bambino-as-roma-trasferta-2024-2025": "AS Roma Kids Kit Away 24/25",
  // Retro
  "01-02-kit-bambino-roma-home": "AS Roma Kids Kit Home 01/02",
  "roma-05-06-home": "AS Roma Home 05/06",
  "roma-14-15-home": "AS Roma Home 14/15",
  "roma-92-93-home": "AS Roma Home 92/93",
  "roma-90-91-away": "AS Roma Away 90/91",
  "roma-91-92-away": "AS Roma Away 91/92",
};

async function main() {
  for (const to of new Set(Object.values(retire))) {
    const target = await prisma.product.findUnique({ where: { slug: to }, select: { isActive: true } });
    if (!target?.isActive) throw new Error(`Redirect target not active: ${to}`);
    if (retire[to]) throw new Error(`Redirect target is being retired: ${to}`);
  }

  for (const [slug, title] of Object.entries(titles)) {
    const product = await prisma.product.findUnique({ where: { slug }, select: { title: true } });
    if (!product) throw new Error(`Missing product: ${slug}`);
    if (product.title === title) continue;
    console.log(`Rename: ${product.title} -> ${title}`);
    if (apply) await prisma.product.update({ where: { slug }, data: { title } });
  }

  const retired = await prisma.product.findMany({ where: { slug: { in: Object.keys(retire) }, isActive: true }, select: { slug: true, title: true } });
  for (const product of retired) console.log(`Retire: ${product.title} -> ${retire[product.slug]}`);
  if (!apply) return;

  await prisma.product.updateMany({ where: { slug: { in: Object.keys(retire) } }, data: { isActive: false } });
  const redirects: { from: string; to: string }[] = JSON.parse(readFileSync(REDIRECTS_FILE, "utf8"));
  // Older redirects pointing at a retired product follow it to the new target (no redirect chains)
  for (const redirect of redirects) if (retire[redirect.to]) redirect.to = retire[redirect.to];
  for (const [from, to] of Object.entries(retire)) if (!redirects.some((r) => r.from === from)) redirects.push({ from, to });
  writeFileSync(REDIRECTS_FILE, JSON.stringify(redirects, null, 2) + "\n");
  console.log(`Retired ${retired.length}, renamed up to ${Object.keys(titles).length}`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
