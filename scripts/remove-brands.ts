// Remove brand names from product text (trademark). Dry run by default; pass --apply to write.
//   --brand=nike,puma   brands to remove (default: adidas)
//   --titles-only       only touch titles (default: titles, descriptions, tags, offers, image alts)
// Slugs are left alone so existing URLs keep working.
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import * as dotenv from "dotenv";
import { writeFileSync } from "fs";

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });
const apply = process.argv.includes("--apply");

const titlesOnly = process.argv.includes("--titles-only");
const brands = (process.argv.find((a) => a.startsWith("--brand="))?.slice(8) ?? "adidas").split(",");
const B = `(?:${brands.join("|")})`;
const BRAND = new RegExp(`\\b${B}\\b`, "i");

// "Roma Away Jersey by adidas" -> "Roma Away Jersey"; "adidas Juventus Home" -> "Juventus Home"
const strip = (text: string) =>
  text
    .replace(new RegExp(`\\s*\\bby\\s+${B}\\b`, "gi"), "")
    .replace(new RegExp(`\\b${B}\\s+x\\s+|\\s+x\\s+${B}\\b`, "gi"), " ")
    .replace(new RegExp(`\\b${B}\\b\\s*`, "gi"), "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;:!?)])/g, "$1")
    .trim();

async function main() {
  const products = await prisma.product.findMany({
    select: {
      id: true, slug: true, title: true, shortDescription: true, description: true, body: true,
      tags: true, offers: true, productImages: { select: { id: true, alt: true } },
    },
  });

  const changes = products
    .map((p) => {
      const data: Record<string, unknown> = {};
      const fields = titlesOnly ? (["title"] as const) : (["title", "shortDescription", "description", "body"] as const);
      for (const field of fields) {
        const value = p[field];
        if (value && BRAND.test(value)) data[field] = strip(value);
      }
      if (titlesOnly) return { product: p, data, images: [] };
      if (p.tags.some((t) => BRAND.test(t))) data.tags = p.tags.filter((t) => !/^\s*adidas\s*$/i.test(t)).map(strip);
      if (p.offers.some((t) => BRAND.test(t))) data.offers = p.offers.map(strip);
      const images = p.productImages.filter((i) => i.alt && BRAND.test(i.alt));
      return { product: p, data, images };
    })
    .filter((c) => Object.keys(c.data).length > 0 || c.images.length > 0);

  const count = (f: string) => changes.filter((c) => f in c.data).length;
  console.log(`Products touched: ${changes.length} of ${products.length}`);
  for (const f of ["title", "shortDescription", "description", "body", "tags", "offers"]) console.log(`  ${f}: ${count(f)}`);
  console.log(`  image alts: ${changes.reduce((n, c) => n + c.images.length, 0)}`);
  console.log(`  slugs containing ${brands.join("/")} (unchanged): ${products.filter((p) => BRAND.test(p.slug)).length}`);
  console.log("\nSample titles:");
  changes.filter((c) => c.data.title).slice(0, process.argv.includes("--all") ? undefined : 12).forEach((c) => console.log(`  ${c.product.title}  ->  ${c.data.title}`));

  if (!apply) return console.log("\nDry run. Re-run with --apply to write.");

  const backup = `catalog-backups/remove-${brands.join("-")}-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(backup, JSON.stringify(changes.map((c) => c.product), null, 2));
  console.log(`\nBackup written: ${backup}`);

  for (const c of changes) {
    await prisma.$transaction([
      ...(Object.keys(c.data).length ? [prisma.product.update({ where: { id: c.product.id }, data: c.data })] : []),
      ...c.images.map((i) => prisma.productImage.update({ where: { id: i.id }, data: { alt: strip(i.alt!) } })),
    ]);
  }
  const left = (await prisma.product.findMany({ select: { title: true } })).filter((p) => BRAND.test(p.title)).length;
  console.log(`Updated ${changes.length} products. Titles still containing ${brands.join("/")}: ${left}`);
}

main().finally(() => prisma.$disconnect());
