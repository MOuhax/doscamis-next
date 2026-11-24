// Black Friday sale prices. Dry run by default; pass --apply to write.
//   --apply                  set discountedPrice one Shopify price point lower (34.99 -> 29.99, ...)
//   --revert=<backup.json>   restore discountedPrice from a backup written by --apply
// Products that already have a discountedPrice are left alone.
// Every target price must exist in the Shopify price variant map (src/lib/shopify.ts),
// otherwise checkout cannot find a Shopify variant for it.
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import * as dotenv from "dotenv";
import { readFileSync, writeFileSync } from "fs";

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });
const apply = process.argv.includes("--apply");
const revertFile = process.argv.find((a) => a.startsWith("--revert="))?.slice(9);

const SALE_PRICES: Record<string, string> = {
  "34.99": "29.99",
  "39.99": "34.99",
  "44.99": "39.99",
  "49.99": "44.99",
  "59.99": "49.99",
};

async function revert(file: string) {
  const backup: { id: string; discountedPrice: string | null }[] = JSON.parse(readFileSync(file, "utf8"));
  console.log(`${backup.length} products to restore from ${file}`);
  if (!apply) return console.log("Dry run. Pass --apply to restore.");
  for (const row of backup) {
    await prisma.product.update({ where: { id: row.id }, data: { discountedPrice: row.discountedPrice } });
  }
  console.log("Restored.");
}

async function main() {
  if (revertFile) return revert(revertFile);

  const products = await prisma.product.findMany({
    where: { isActive: true, discountedPrice: null },
    select: { id: true, slug: true, price: true, discountedPrice: true },
  });

  const changes = products
    .map((p) => ({ ...p, from: p.price.toFixed(2), to: SALE_PRICES[p.price.toFixed(2)] }))
    .filter((p) => p.to);

  const summary = new Map<string, number>();
  for (const c of changes) summary.set(`${c.from} -> ${c.to}`, (summary.get(`${c.from} -> ${c.to}`) ?? 0) + 1);
  console.log(`${products.length} active products without a sale price, ${changes.length} to change:`);
  for (const [k, n] of summary) console.log(`  ${k}: ${n}`);
  const untouched = new Map<string, number>();
  for (const p of products) if (!SALE_PRICES[p.price.toFixed(2)]) untouched.set(p.price.toFixed(2), (untouched.get(p.price.toFixed(2)) ?? 0) + 1);
  console.log("Unchanged prices:", Object.fromEntries(untouched));

  if (!apply) return console.log("Dry run. Pass --apply to write.");

  const backupFile = `catalog-backups/black-friday-prices-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(backupFile, JSON.stringify(changes.map((c) => ({ id: c.id, slug: c.slug, discountedPrice: null })), null, 2));
  console.log(`Backup written to ${backupFile}`);

  for (const c of changes) {
    await prisma.product.update({ where: { id: c.id }, data: { discountedPrice: c.to } });
  }
  console.log(`Updated ${changes.length} products.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
