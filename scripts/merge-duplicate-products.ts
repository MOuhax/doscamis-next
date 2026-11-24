// Merges catalog duplicates: the same shirt listed several times under different titles
// (Authentic / Youth / Women's / player-name copies from the World Soccer Shop import, plus
// our own Italian-titled copies). Per group, one product is kept and retitled, its gallery gets
// the extra images listed, and every other copy is deactivated (never deleted, so order history
// stays intact). Reviews move to the kept product, and old slugs are added to
// src/data/product-redirects.json, which next.config.js turns into 301s. Products we don't sell
// at all (`removals`) are deactivated and redirected the same way.
// Dry run by default; pass --apply to write. A full JSON backup is saved before any write.
import "dotenv/config";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../src/lib/prismaDB";

const APPLY = process.argv.includes("--apply");
const BACKUP_DIR = path.join(process.cwd(), "catalog-backups");
const REDIRECTS_FILE = path.join(process.cwd(), "src/data/product-redirects.json");

type MergeGroup = {
  keep: string;
  title: string;
  merge: string[];
  // Slugs whose first image is appended to the kept product's gallery (e.g. a back with name/number)
  extraImagesFrom?: string[];
};

const groups: MergeGroup[] = [
  // AC MILAN 2026/27
  {
    keep: "ac-milan-maglia-home-2026-27",
    title: "AC MILAN MAGLIA HOME 2026/27",
    merge: [
      "ac-milan-maglia-match-home-2026-27",
      "ac-milan-maglia-modric-home-2026-27",
      "ac-milan-26-27-home-jersey-by-puma-a1133932",
      "ac-milan-26-27-authentic-home-jersey-by-puma-a1133931",
      "ac-milan-26-27-women-s-home-jersey-by-puma-a1133970",
      "ac-milan-26-27-youth-home-jersey-by-puma-a1133959",
      "christian-pulisic-ac-milan-26-27-home-jersey-by-puma-a1133997",
      "christian-pulisic-ac-milan-26-27-home-jersey-by-puma-rv7032099",
      "christian-pulisic-ac-milan-26-27-authentic-home-jersey-by-puma-rv7032076",
      "christian-pulisic-ac-milan-26-27-youth-home-jersey-by-puma-rv7032085",
      "luka-modric-ac-milan-26-27-home-jersey-by-puma-rv7032080",
      "luka-modric-ac-milan-26-27-authentic-home-jersey-by-puma-rv7032077",
      "luka-modric-ac-milan-26-27-youth-home-jersey-by-puma-rv7032086",
      "pervis-estupinan-ac-milan-26-27-authentic-home-jersey-by-puma-rv7032078",
    ],
    extraImagesFrom: ["christian-pulisic-ac-milan-26-27-home-jersey-by-puma-rv7032099"],
  },
  {
    keep: "ac-milan-maglia-home-maniche-lunghe-2026-27",
    title: "AC MILAN MAGLIA HOME MANICHE LUNGHE 2026/27",
    merge: [
      "ac-milan-26-27-long-sleeve-home-jersey-by-puma-a1133933",
      "christian-pulisic-ac-milan-26-27-long-sleeve-home-jersey-by-puma-rv7032082",
      "luka-modric-ac-milan-26-27-long-sleeve-home-jersey-by-puma-rv7032083",
      "pervis-estupinan-ac-milan-26-27-long-sleeve-home-jersey-by-puma-rv7032084",
    ],
    extraImagesFrom: ["christian-pulisic-ac-milan-26-27-long-sleeve-home-jersey-by-puma-rv7032082"],
  },
  {
    keep: "ac-milan-away-26-27",
    title: "AC MILAN MAGLIA AWAY 2026/27",
    merge: [
      "ac-milan-maglia-away-2026-27",
      "ac-milan-maglia-match-away-2026-27",
      "ac-milan-26-27-away-jersey-by-puma-a1133936",
      "ac-milan-26-27-authentic-away-jersey-by-puma-a1133935",
      "ac-milan-26-27-youth-away-jersey-by-puma-a1133960",
      "christian-pulisic-ac-milan-26-27-away-jersey-by-puma-rv7032091",
      "christian-pulisic-ac-milan-26-27-authentic-away-jersey-by-puma-rv7032089",
      "christian-pulisic-ac-milan-26-27-youth-away-jersey-by-puma-rv7032087",
      "luka-modric-ac-milan-26-27-away-jersey-by-puma-rv7032092",
      "luka-modric-ac-milan-26-27-authentic-away-jersey-by-puma-rv7032090",
      "luka-modric-ac-milan-26-27-youth-away-jersey-by-puma-rv7032088",
    ],
    extraImagesFrom: ["christian-pulisic-ac-milan-26-27-away-jersey-by-puma-rv7032091"],
  },
  {
    keep: "ac-milan-maglia-3rd-2026-27",
    title: "AC MILAN MAGLIA THIRD 2026/27",
    merge: [
      "ac-milan-26-27-third-jersey-by-puma-a1133938",
      "ac-milan-26-27-authentic-third-jersey-by-puma-a1133937",
      "ac-milan-26-27-women-s-third-jersey-by-puma-a1133971",
      "ac-milan-26-27-youth-third-jersey-by-puma-a1133961",
      "christian-pulisic-ac-milan-26-27-third-jersey-by-puma-rv7032095",
      "christian-pulisic-ac-milan-26-27-authentic-third-jersey-by-puma-rv7032093",
      "christian-pulisic-ac-milan-26-27-youth-third-jersey-by-puma-rv7032097",
      "luka-modric-ac-milan-26-27-third-jersey-by-puma-rv7032096",
      "luka-modric-ac-milan-26-27-authentic-third-jersey-by-puma-rv7032094",
    ],
    extraImagesFrom: ["christian-pulisic-ac-milan-26-27-third-jersey-by-puma-rv7032095"],
  },
  {
    keep: "ac-milan-completino-bambino-home-2026-27",
    title: "AC MILAN COMPLETINO BAMBINO HOME 2026/27",
    merge: [
      "ac-milan-completino-bambino-modric-home-2026-27",
      "ac-milan-completino-bambino-pulisic-home-2026-27",
      "ac-milan-completino-bambino-rafael-leao-home-2026-27",
    ],
    extraImagesFrom: ["ac-milan-completino-bambino-rafael-leao-home-2026-27"],
  },

  // JUVENTUS 2025/26
  {
    keep: "25-26-juventus-away",
    title: "JUVENTUS MAGLIA AWAY 2025/26",
    merge: [
      "juventus-25-26-away-jersey-by-adidas-a1116878",
      "juventus-25-26-ucl-away-jersey-by-adidas-rv7026493",
      "juventus-25-26-youth-away-jersey-by-adidas-a1117188",
      "juventus-25-26-ucl-youth-away-jersey-by-adidas-rv7026496",
      "juventus-25-26-women-s-away-jersey-by-adidas-a1117102",
    ],
    extraImagesFrom: ["juventus-25-26-away-jersey-by-adidas-a1116878"],
  },
];

// Products we don't sell at all (e.g. Authentic versions): deactivated and redirected to the
// regular version of the shirt. `to` is a product slug, or a site path starting with "/".
const removals: Array<{ slug: string; to: string }> = [
  { slug: "ac-milan-25-26-authentic-home-jersey-by-puma-a1118176", to: "2025-2026-ac-milan-home-shirt" },
  { slug: "christian-pulisic-ac-milan-25-26-authentic-home-jersey-by-puma-rv7023505", to: "2025-2026-ac-milan-home-shirt" },
  { slug: "ac-milan-25-26-authentic-away-jersey-by-puma-a1119743", to: "25-26-ac-milan-away" },
  { slug: "christian-pulisic-ac-milan-25-26-authentic-away-jersey-by-puma-rv7025278", to: "25-26-ac-milan-away" },
  { slug: "santiago-gimenez-ac-milan-25-26-authentic-away-jersey-by-puma-rv7025279", to: "25-26-ac-milan-away" },
  { slug: "ac-milan-25-26-authentic-third-jersey-by-puma-a1119739", to: "ac-milan-third-25-26" },
  { slug: "inter-milan-25-26-authentic-third-jersey-by-nike-a1121600", to: "inter-25-26-third" },
  { slug: "inter-milan-25-26-ucl-authentic-third-jersey-by-nike-rv7026484", to: "inter-25-26-third" },
  { slug: "inter-milan-26-27-authentic-home-jersey-by-nike-a1130612", to: "inter-milan-home-26-27" },
  { slug: "inter-milan-26-27-authentic-away-jersey-by-nike-a1135652", to: "inter-away-26-27" },
  { slug: "inter-milan-26-27-authentic-third-jersey-by-nike-a1135655", to: "inter-milan-26-27-third-jersey-by-nike-a1135663" },
  { slug: "champions-inter-milan-26-27-authentic-third-jersey-by-nike-rv7032561", to: "inter-milan-26-27-third-jersey-by-nike-a1135663" },
  { slug: "inter-milan-2026-authentic-fourth-jersey-by-nike-a1128868", to: "inter-milan-2026-fourth-jersey-by-nike-a1128893" },
  { slug: "juventus-25-26-authentic-away-jersey-by-adidas-a1116762", to: "25-26-juventus-away" },
  { slug: "juventus-25-26-ucl-authentic-away-jersey-by-adidas-rv7026490", to: "25-26-juventus-away" },
  { slug: "juventus-26-27-authentic-home-jersey-by-adidas-a1132257", to: "juventus-home-2026-2027" },
  { slug: "weston-mckennie-juventus-26-27-authentic-home-jersey-by-adidas-rv7032067", to: "juventus-home-2026-2027" },
  { slug: "juventus-26-27-authentic-away-jersey-by-adidas-a1134740", to: "juventus-away-26-27" },
  { slug: "men-s-authentic-adidas-juventus-third-jersey-26-27-a1134739", to: "juventus-third-2026-2027" },
  { slug: "kenan-yildiz-juventus-26-27-authentic-third-jersey-by-adidas-rv7032072", to: "juventus-third-2026-2027" },
  { slug: "juventus-2026-authentic-studio-sgura-jersey-by-adidas-a1127310", to: "/squadre/juventus" },
  { slug: "as-roma-26-27-authentic-home-jersey-by-adidas-a1132264", to: "roma-home-26-27" },
  { slug: "as-roma-26-27-authentic-ucl-home-jersey-by-adidas-rv7032359", to: "roma-home-26-27" },
];

type Redirect = { from: string; to: string };

async function main() {
  const removalTargets = removals.map((removal) => removal.to).filter((to) => !to.startsWith("/"));
  const allSlugs = [...groups.flatMap((group) => [group.keep, ...group.merge]), ...removals.map((removal) => removal.slug)];
  const duplicated = allSlugs.filter((slug, index) => allSlugs.indexOf(slug) !== index);
  if (duplicated.length) throw new Error(`Slug listed twice: ${duplicated.join(", ")}`);

  const products = await prisma.product.findMany({
    where: { slug: { in: allSlugs } },
    include: {
      productImages: { orderBy: { order: "asc" } },
      productVariants: true,
      reviews: { select: { id: true } },
      _count: { select: { orderItems: true } },
    },
  });
  const bySlug = new Map(products.map((product) => [product.slug, product]));
  const missing = allSlugs.filter((slug) => !bySlug.has(slug));
  if (missing.length) throw new Error(`Products not found: ${missing.join(", ")}`);

  const activeTargets = await prisma.product.findMany({
    where: { slug: { in: removalTargets }, isActive: true },
    select: { slug: true },
  });
  const deadTargets = removalTargets.filter((slug) => !activeTargets.some((target) => target.slug === slug));
  if (deadTargets.length) throw new Error(`Redirect targets not active: ${deadTargets.join(", ")}`);

  const existingRedirects: Redirect[] = JSON.parse(await readFile(REDIRECTS_FILE, "utf8").catch(() => "[]"));
  const redirects = new Map(existingRedirects.map((redirect) => [redirect.from, redirect.to]));

  for (const group of groups) {
    const keep = bySlug.get(group.keep)!;
    const merged = group.merge.map((slug) => bySlug.get(slug)!);
    console.log(`\nKEEP  ${keep.slug}  (orders=${keep._count.orderItems})`);
    console.log(`      "${keep.title}" -> "${group.title}"`);
    for (const product of merged) {
      console.log(`  off ${product.slug}  (orders=${product._count.orderItems}, reviews=${product.reviews.length})${product.isActive ? "" : "  [already inactive]"}`);
    }
    for (const product of merged) redirects.set(product.slug, keep.slug);
  }

  if (removals.length) console.log("\nREMOVE");
  for (const removal of removals) {
    const product = bySlug.get(removal.slug)!;
    console.log(`  off ${product.slug}  (orders=${product._count.orderItems})${product.isActive ? "" : "  [already inactive]"}  -> ${removal.to}`);
    redirects.set(removal.slug, removal.to);
  }

  // A kept product must never redirect away, and chains collapse onto their final target
  for (const group of groups) redirects.delete(group.keep);
  const resolve = (slug: string, seen = new Set<string>()): string => {
    const next = redirects.get(slug);
    return next && !seen.has(next) ? resolve(next, seen.add(slug)) : slug;
  };
  const redirectList = [...redirects.keys()].sort().map((from) => ({ from, to: resolve(from) }));

  const deactivated = groups.reduce((sum, group) => sum + group.merge.length, 0) + removals.length;
  console.log(`\n${groups.length} groups, ${deactivated} products to deactivate, ${redirectList.length} redirects in total`);

  if (!APPLY) {
    console.log("\nDry run. Pass --apply to write.");
    return;
  }

  await mkdir(BACKUP_DIR, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = path.join(BACKUP_DIR, `merge-duplicates-backup-${timestamp}.json`);
  await writeFile(backupPath, JSON.stringify({ generatedAt: new Date().toISOString(), groups, products }, null, 2));
  console.log(`Backup: ${backupPath}`);

  for (const group of groups) {
    const keep = bySlug.get(group.keep)!;
    const merged = group.merge.map((slug) => bySlug.get(slug)!);
    const knownUrls = new Set(keep.productImages.map((image) => image.url));
    const extraUrls = (group.extraImagesFrom ?? [])
      .map((slug) => bySlug.get(slug)?.productImages[0]?.url)
      .filter((url): url is string => !!url && !knownUrls.has(url));
    const nextOrder = Math.max(-1, ...keep.productImages.map((image) => image.order)) + 1;

    await prisma.$transaction([
      prisma.product.update({
        where: { id: keep.id },
        data: {
          title: group.title,
          isActive: true,
          quantity: Math.max(keep.quantity, ...merged.map((product) => product.quantity)),
        },
      }),
      ...extraUrls.map((url, index) =>
        prisma.productImage.create({
          data: { productId: keep.id, url, alt: group.title, order: nextOrder + index },
        }),
      ),
      prisma.review.updateMany({
        where: { productId: { in: merged.map((product) => product.id) } },
        data: { productId: keep.id },
      }),
      prisma.product.updateMany({
        where: { id: { in: merged.map((product) => product.id) } },
        data: { isActive: false },
      }),
    ]);
    console.log(`Merged ${merged.length} into ${keep.slug}`);
  }

  if (removals.length) {
    await prisma.product.updateMany({
      where: { slug: { in: removals.map((removal) => removal.slug) } },
      data: { isActive: false },
    });
    console.log(`Removed ${removals.length} products`);
  }

  await mkdir(path.dirname(REDIRECTS_FILE), { recursive: true });
  await writeFile(REDIRECTS_FILE, `${JSON.stringify(redirectList, null, 2)}\n`);
  console.log(`Redirects written: ${REDIRECTS_FILE}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
