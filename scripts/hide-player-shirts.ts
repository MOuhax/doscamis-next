// Hide player-name shirts from the shop, category and team grids (they stay live and searchable).
// Shoppers customize the plain shirt with any name instead, and the player versions made the
// grids long to scroll. Kids kits with a player name are kept listed: they sell.
// Dry run by default; pass --apply to write. Pass --undo to remove the tag again.
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import * as dotenv from "dotenv";
import { writeFileSync } from "fs";
import { HIDE_FROM_LISTINGS_TAG } from "../src/lib/listingVisibility";

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });
const apply = process.argv.includes("--apply");
const undo = process.argv.includes("--undo");

const SLUGS = [
  "kenan-yildiz-juventus-26-27-third-jersey-by-adidas-rv7032074",
  "kenan-yildiz-juventus-26-27-home-jersey-by-adidas-rv7032068",
  "nicolo-barella-inter-milan-26-27-home-jersey-by-nike-rv7032567",
  "federico-dimarco-inter-milan-26-27-home-jersey-by-nike-rv7032566",
  "christian-pulisic-ac-milan-25-26-youth-home-jersey-by-puma-rv7023511",
  "santiago-gimenez-ac-milan-25-26-home-jersey-by-puma-rv7023503",
  "christian-pulisic-ac-milan-25-26-youth-away-jersey-by-puma-rv7025281",
  "santiago-gimenez-ac-milan-25-26-youth-home-jersey-by-puma-rv7023512",
  "as-roma-maglia-malen-home-2026-27",
  "as-roma-maglia-dybala-away-2026-27",
  "as-roma-maglia-malen-away-2026-27",
  "fiorentina-maglia-mastantuono-home-2026-27",
  "atalanta-maglia-gaetano-home-2026-27",
  "atalanta-maglia-raspadori-home-2026-27",
  "ac-milan-maglia-cisse-home-2026-27",
  "ac-milan-maglia-moreira-home-2026-27",
  "frosinone-maglia-raimondo-home-2026-27",
  "fc-inter-maglia-lautaro-home-2026-27",
  "juventus-maglia-yildiz-home-2026-27",
  "as-roma-maglia-dybala-home-2026-27",
  "chelsea-maglia-palmer-home-2026-27",
  "manchester-city-maglia-cherki-home-2026-27",
  "manchester-city-maglia-haaland-home-2026-27",
  "tottenham-maglia-tonali-away-2026-27",
  "tottenham-maglia-tonali-home-2026-27",
  "tottenham-maglia-tonali-kids-home-2026-27",
  "maglia-spagna-finale-coppa-del-mondo-2026-uomo-lamine-yamal",
  "maglia-canada-davies-coppa-del-mondo-uomo-casa-2026",
  "maglia-canada-davies-coppa-del-mondo-uomo-third-2026",
  "maglia-messico-alvarez-uomo-third-2026-2027",
  "maglia-messico-chicharito-uomo-third-2026-2027",
  "maglia-messico-gimenez-uomo-third-2026-2027",
  "maglia-messico-oberlin-uomo-third-2026-2027",
  "maglia-messico-sanchez-uomo-third-2026-2027",
  "maglia-croazia-modric-uomo-casa-2026-2027",
  "maglia-croazia-sucic-uomo-casa-2026-2027",
  "maglia-croazia-modric-uomo-trasferta-2026-2027",
  "maglia-argentina-casa-2026-27-messi",
  "maglia-argentina-casa-2026-27-alvarez",
  "maglia-argentina-trasferta-2026-27-alvarez",
  "maglia-brasile-casa-2026-27-neymar-jr",
  "maglia-brasile-trasferta-2026-27-neymar-jr",
  "maglia-spagna-casa-2026-27-lamine-yamal",
  "maglia-spagna-trasferta-2026-27-lamine-yamal",
  "maglia-germania-casa-2026-27-musiala",
  "maglia-argentina-trasferta-2026-27-messi",
  "maglia-portogallo-casa-2026-27-ronaldo",
  "maglia-croazia-casa-2026-27-modric",
  "maglia-francia-casa-2026-27-mbappe",
  "maglia-francia-trasferta-2026-27-mbappe",
  "maglia-real-madrid-mbappe-terza-2024-25",
  // Not caught by the player-name list
  "weston-mckennie-juventus-26-27-long-sleeve-home-jersey-by-adidas-rv7032071",
  "weston-mckennie-juventus-26-27-third-jersey-by-adidas-rv7032075",
  "weston-mckennie-juventus-26-27-home-jersey-by-adidas-rv7032069",
];

async function main() {
  const products = await prisma.product.findMany({
    where: { slug: { in: SLUGS } },
    select: { id: true, slug: true, title: true, tags: true },
  });
  const missing = SLUGS.filter((slug) => !products.some((p) => p.slug === slug));
  if (missing.length) console.log(`Not found (${missing.length}):`, missing);

  const changes = products
    .map((p) => ({
      ...p,
      next: undo
        ? p.tags.filter((t) => t !== HIDE_FROM_LISTINGS_TAG)
        : p.tags.includes(HIDE_FROM_LISTINGS_TAG) ? p.tags : [...p.tags, HIDE_FROM_LISTINGS_TAG],
    }))
    .filter((p) => p.next.length !== p.tags.length);

  console.log(`${undo ? "Unhide" : "Hide"} ${changes.length} of ${products.length} products:`);
  changes.forEach((p) => console.log(`  - ${p.title}`));

  if (!apply) {
    console.log("\nDry run. Pass --apply to write.");
    return;
  }

  const backup = `catalog-backups/hide-player-shirts-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(backup, JSON.stringify(changes.map(({ id, slug, tags }) => ({ id, slug, tags })), null, 1));
  console.log(`\nBackup: ${backup}`);

  for (const p of changes) {
    await prisma.product.update({ where: { id: p.id }, data: { tags: p.next } });
  }
  console.log(`Updated ${changes.length} products.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
