// Italy home 2026/27 was listed three times (Dec 2026). The two copies are deactivated (never
// deleted, so order history stays), their reviews move to the kept product, and their slugs 301
// to it via src/data/product-redirects.json. The kept product gets a simple English title.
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
const KEEP = "maglia-italia-uomo-casa-2026-2027";
const TITLE = "Italy Home 26/27";
// Same shirt listed three times
const RETIRE = ["italia-home-2026", "italy-2026-home"];

async function main() {
  const keep = await prisma.product.findUnique({ where: { slug: KEEP }, select: { id: true, title: true, isActive: true } });
  if (!keep?.isActive) throw new Error(`Kept product not active: ${KEEP}`);
  if (keep.title !== TITLE) console.log(`Rename: ${keep.title} -> ${TITLE}`);

  const retired = await prisma.product.findMany({
    where: { slug: { in: RETIRE }, isActive: true },
    select: { id: true, slug: true, title: true, _count: { select: { reviews: true } } },
  });
  for (const product of retired) console.log(`Retire: ${product.title} (${product._count.reviews} reviews) -> ${KEEP}`);
  if (!apply) return console.log("Dry run. Pass --apply to write.");

  await prisma.$transaction([
    prisma.product.update({ where: { id: keep.id }, data: { title: TITLE } }),
    prisma.review.updateMany({ where: { productId: { in: retired.map((product) => product.id) } }, data: { productId: keep.id } }),
    prisma.product.updateMany({ where: { slug: { in: RETIRE } }, data: { isActive: false } }),
  ]);
  const redirects: { from: string; to: string }[] = JSON.parse(readFileSync(REDIRECTS_FILE, "utf8"));
  for (const redirect of redirects) if (RETIRE.includes(redirect.to)) redirect.to = KEEP;
  for (const from of RETIRE) if (!redirects.some((r) => r.from === from)) redirects.push({ from, to: KEEP });
  writeFileSync(REDIRECTS_FILE, JSON.stringify(redirects, null, 2) + "\n");
  console.log(`Retired ${retired.length}, renamed ${KEEP}`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
