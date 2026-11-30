// Napoli team page cleanup (Nov 2026): one product per shirt, simple English titles.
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

const HOME_2627 = "napoli-home-26-27";
const KIDS_HOME_2526 = "napoli-completino-bambino-home-2025-26";

const retire: Record<string, string> = {
  // Same shirt listed twice
  "ssc-napoli-maglia-home-centenaria-2026-27": HOME_2627,
  "ssc-napoli-maglia-away-2026-27": "napoli-away-26-27",
  "ssc-napoli-maglia-3rd-2026-27": "napoli-third-away-26-27",
  "kit-calcio-bambino-napoli-casa-2025-2026": KIDS_HOME_2526,
  "kids-napoli-home-25-26": KIDS_HOME_2526,
  "kit-calcio-bambino-napoli-2024-25": "kit-calcio-bambino-napoli-casa-2024-2025",
};

const titles: Record<string, string> = {
  // 2026/27
  [HOME_2627]: "Napoli Home 26/27",
  "napoli-third-away-26-27": "Napoli Third 26/27",
  "ssc-napoli-maglia-edizione-speciale-blu-oro-2026-27": "Napoli Special Edition Blue/Gold 26/27",
  "ssc-napoli-maglia-halloween-2026-27": "Napoli Halloween Grey 26/27",
  "ssc-napoli-maglia-halloween-rossa-2026-27": "Napoli Halloween Red 26/27",
  "ssc-napoli-completino-bambino-home-2026-27": "Napoli Kids Kit Home 26/27",
  "ssc-napoli-maglia-bambino-home-centenaria-2026-27": "Napoli Kids Shirt Home 26/27",
  // 2025/26
  "2025-26-napoli-halloween-red": "Napoli Halloween Orange 25/26",
  "napoli-training-kit-25-26": "Napoli Training Shirt Blue 25/26",
  "napoli-training-kit-25-26-black": "Napoli Training Shirt Black 25/26",
  "25-26-napoli-training-kit-bianco": "Napoli Training Kit White 25/26",
  "25-26-napoli-training-kit-blu": "Napoli Training Kit Blue 25/26",
  "25-26-napoli-training-kit-nero": "Napoli Training Kit Black 25/26",
  "25-26-napoli-x-ea7-tracksuit-black": "Napoli x EA7 Tracksuit Black 25/26",
  "25-26-napoli-x-ea7-tracksuit-blue": "Napoli x EA7 Tracksuit Blue 25/26",
  "25-26-napoli-x-ea7-tracksuit-grey": "Napoli x EA7 Tracksuit Grey 25/26",
  [KIDS_HOME_2526]: "Napoli Kids Kit Home 25/26",
  "kit-calcio-bambino-napoli-trasferta-2025-2026": "Napoli Kids Kit Away 25/26",
  "kit-calcio-bambino-napoli-terza-2025-2026": "Napoli Kids Kit Third 25/26",
  "kit-calcio-bambino-napoli-halloween-2025-2026": "Napoli Kids Kit Halloween 25/26",
  // 2024/25
  "maglia-napoli-24-25-2": "Napoli Home 24/25",
  "maglia-napoli-24-25": "Napoli Away 24/25",
  "napoli-24-25-terza": "Napoli Third 24/25",
  "kit-calcio-bambino-napoli-casa-2024-2025": "Napoli Kids Kit Home 24/25",
  "kit-calcio-bambino-napoli-trasferta-2024-25": "Napoli Kids Kit Away 24/25",
  // Specials
  "napoli-training": "Napoli Training Shirt Black Camo",
  "napoli-san-valentino-edition": "Napoli Valentine's Day Edition",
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
