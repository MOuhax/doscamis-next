// Milan team page cleanup (Nov 2026): one product per shirt, simple English titles.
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

const HOME_2627 = "ac-milan-maglia-home-2026-27";
const HOME_2526 = "2025-2026-ac-milan-home-shirt";
const THIRD_2526 = "ac-milan-third-25-26";
const KIDS_HOME_2526 = "kit-calcio-bambino-ac-milan-casa-2025-2026";
const KIDS_AWAY_2526 = "kit-calcio-bambino-ac-milan-trasferta-2025-2026";

const retire: Record<string, string> = {
  // Same shirt listed twice
  "ac-milan-25-26-home-jersey-by-puma-a1118180": HOME_2526,
  "25-26-ac-milan-home": HOME_2526,
  "maglia-milan-home-2024-25": "2024-2025-ac-milan-home-shirt",
  "ac-milan-25-26-third-jersey-by-puma-a1119741": THIRD_2526,
  "kit-calcio-bambino-milan-casa-2025-26": KIDS_HOME_2526,
  "kit-calcio-bambino-milan-2024-25-tmy5": "kit-calcio-bambino-ac-milan-casa-nero-2024-2025",
  "kit-calcio-bambino-ac-milan-trasferta-bianco-2024-2025": "kit-calcio-bambino-ac-milan-trasferta-2024-2025",
  // Women's and Youth copies
  "ac-milan-25-26-women-s-third-jersey-by-puma-a1119795": THIRD_2526,
  "ac-milan-25-26-youth-third-jersey-by-puma-a1119809": THIRD_2526,
  "ac-milan-25-26-youth-home-jersey-by-puma-a1118184": KIDS_HOME_2526,
  "ac-milan-25-26-youth-away-jersey-by-puma-a1119811": KIDS_AWAY_2526,
  // Player names
  "ac-milan-maglia-cisse-home-2026-27": HOME_2627,
  "ac-milan-maglia-moreira-home-2026-27": HOME_2627,
  "santiago-gimenez-ac-milan-25-26-home-jersey-by-puma-rv7023503": HOME_2526,
  "santiago-gimenez-ac-milan-25-26-youth-home-jersey-by-puma-rv7023512": KIDS_HOME_2526,
  "christian-pulisic-ac-milan-25-26-youth-home-jersey-by-puma-rv7023511": KIDS_HOME_2526,
  "christian-pulisic-ac-milan-25-26-youth-away-jersey-by-puma-rv7025281": KIDS_AWAY_2526,
};

const titles: Record<string, string> = {
  // 2026/27
  [HOME_2627]: "AC Milan Home 26/27",
  "ac-milan-away-26-27": "AC Milan Away 26/27",
  "ac-milan-maglia-3rd-2026-27": "AC Milan Third 26/27",
  "ac-milan-maglia-home-maniche-lunghe-2026-27": "AC Milan Home Long Sleeve 26/27",
  "ac-milan-second-away-2026-27": "AC Milan Second Away 26/27",
  "puma-ac-milan-long-sleeve-king-jersey-26-27-a1134049": "AC Milan King Long Sleeve 26/27",
  "ac-milan-2026-slam-jam-fourth-jersey-by-puma-a1137590": "AC Milan x Slam Jam Fourth Silver Long Sleeve 2026",
  "ac-milan-x-slam-jam-26-27": "AC Milan x Slam Jam Fourth Silver 2026",
  "puma-ac-milan-x-slam-jam-jersey-25-26-a1137591": "AC Milan x Slam Jam Fourth Red Long Sleeve 2026",
  "ac-milan-completino-bambino-home-2026-27": "AC Milan Kids Kit Home 26/27",
  "ac-milan-completino-bambino-away-2026-27": "AC Milan Kids Kit Away 26/27",
  "ac-milan-completino-bambino-third-2026-27": "AC Milan Kids Kit Third 26/27",
  // 2025/26
  [HOME_2526]: "AC Milan Home 25/26",
  "25-26-ac-milan-2nd-away": "AC Milan Second Away 25/26",
  "ac-milan-maglia-fourth-rossa-verde-2025-26": "AC Milan Fourth Red/Green 25/26",
  "ac-milan-maglia-pre-partita-nera-2025-26": "AC Milan Pre-Match Black 25/26",
  "25-26-ac-milan-tracksuit-black-red": "AC Milan Tracksuit Black/Red 25/26",
  "25-26-ac-milan-tracksuit-green-black": "AC Milan Tracksuit Green/Black 25/26",
  "25-26-ac-milan-tracksuit-red": "AC Milan Tracksuit Red 25/26",
  "25-26-milan-training-kit-nero-rosso": "AC Milan Training Kit Black/Red 25/26",
  "25-26-milan-training-kit-rosso": "AC Milan Training Kit Red 25/26",
  [KIDS_HOME_2526]: "AC Milan Kids Kit Home 25/26",
  [KIDS_AWAY_2526]: "AC Milan Kids Kit Away 25/26",
  "kit-calcio-bambino-ac-milan-portiere-casa-2025-2026": "AC Milan Kids Goalkeeper Kit Light Blue 25/26",
  "kit-calcio-bambino-ac-milan-portiere-trasferta-2025-2026": "AC Milan Kids Goalkeeper Kit Orange 25/26",
  "kit-calcio-bambino-milan-2024-25-uxpn": "AC Milan Kids Kit Fourth Red/Green 25/26",
  "kit-calcio-bambino-milan-2025-26": "AC Milan Kids Kit Black/Green 25/26",
  // 2024/25
  "2024-2025-ac-milan-home-shirt": "AC Milan Home 24/25",
  "maglia-away-milan-2024-25": "AC Milan Away 24/25",
  "milan-3-maglia-24-25": "AC Milan Third 24/25",
  "maglia-milan-portiere-24-25": "AC Milan Goalkeeper 24/25",
  "kit-calcio-bambino-ac-milan-casa-nero-2024-2025": "AC Milan Kids Kit Home 24/25",
  "kit-calcio-bambino-ac-milan-trasferta-2024-2025": "AC Milan Kids Kit Away 24/25",
  "kit-calcio-bambino-milan-2024-25": "AC Milan Kids Kit Cream 24/25",
  "kit-calcio-bambino-milan-2024-25-k0mf": "AC Milan Kids Kit Grey 24/25",
  // Specials and retro
  "milan-x": "AC Milan x Off-White Special Edition",
  "milan-x-balmain-concept": "AC Milan x Balmain Concept",
  "milan-125-anniversario": "AC Milan 125th Anniversary",
  "ac-milan-home-2008-09": "AC Milan Home 08/09",
  "ac-milan-98-99-away": "AC Milan Away 98/99",
  "ac-milan-2006-away": "AC Milan Away 06/07",
  "ac-milan-2006-third": "AC Milan Third 06/07",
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
