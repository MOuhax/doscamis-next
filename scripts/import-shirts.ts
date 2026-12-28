// npm run catalog:shirts -- scripts/catalogue/2026-12.json [--apply]
// Only import reviewed shirts. Keep the original photos cached locally between runs.
import "dotenv/config";
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { prisma } from "../src/lib/prismaDB";
import { syncProductToAlgolia } from "../src/lib/algolia";
import { getPairKey, isKidsProduct } from "../src/utils/kids";
import { getClub } from "../src/utils/clubs";
import redirects from "../src/data/product-redirects.json";

type Shirt = {
  team: string;
  kit: string;
  season: string;
  category: string;
  detail: string;
  source: string;
  photos: { url: string; sha256: string }[];
  tags?: string[];
  kids?: boolean;
};

const apply = process.argv.includes("--apply");
const retiredSlugs = new Set(redirects.map(item => item.from));
const cache = "catalog-backups/shirts";
const sizes = ["S", "M", "L", "XL", "XXL"];
const kidsSizes = ["BAMBINO S", "BAMBINO M", "BAMBINO L", "BAMBINO XL"];
const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Accept a folder of previously reviewed supplier photos without contacting the source again.
function stage(input: string) {
  const output = input.replace(/\.json$/, ".reviewed.json");
  const batch: (Omit<Shirt, "photos"> & { photos: { url: string; file: string }[] })[] =
    JSON.parse(readFileSync(input, "utf8"));
  mkdirSync(cache, { recursive: true });
  const reviewed = batch.map(row => ({
    ...row,
    photos: row.photos.map(({ url, file }) => {
      const bytes = readFileSync(file);
      const sha256 = createHash("sha256").update(bytes).digest("hex");
      const path = join(cache, sha256);
      if (!existsSync(path)) writeFileSync(path, bytes, { flag: "wx" });
      return { url, sha256 };
    }),
  }));
  reviewed.forEach(plan);
  writeFileSync(output, JSON.stringify(reviewed, null, 2) + "\n", { flag: "wx" });
  console.log(`Staged ${reviewed.length} shirts locally in ${output}`);
}

function plan(shirt: Shirt) {
  const { team, kit, season, detail, category, photos, source, kids } = shirt;
  const title = `${team} Maglia ${kids ? "Bambino " : ""}${kit} ${season}`;
  const slug = slugify(title);
  if (!team || !kit || !detail || !/^20\d\d\/\d\d$/.test(season) || !getClub(team) ||
      Number(season.slice(-2)) !== (Number(season.slice(0, 4)) + 1) % 100 ||
      !!kids !== (category === "completini-bambino") || !photos.length ||
      [source, ...photos.map(photo => photo.url)].some(url => new URL(url).protocol !== "https:") ||
      photos.some(photo => !/^[a-f0-9]{64}$/.test(photo.sha256))) {
    throw new Error(`Incomplete or invalid listing: ${slug}`);
  }
  const tags = [...new Set([team, kit, season.replace("/", "-"), "Football Jersey", "Nuovi Arrivi", ...(shirt.tags ?? [])])];
  return { ...shirt, title, slug, tags, shortDescription: `${title}. ${detail}` };
}

async function main() {
  if (!process.argv[2]?.endsWith(".json")) throw new Error("Pass the reviewed release JSON as the first argument.");
  if (process.argv.includes("--stage")) {
    if (apply) throw new Error("Stage and publish separately.");
    return stage(process.argv[2]);
  }
  const batch: Shirt[] = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const categories = new Map((await prisma.category.findMany()).map(c => [c.slug, c.id]));
  const existing = await prisma.product.findMany({
    select: { id: true, slug: true, title: true, category: { select: { slug: true } }, isActive: true }
  });
  const pending = [];
  const keys = new Set<string>();
  const slugs = new Set<string>();
  const pictures = new Set<string>();
  for (const row of batch.map(plan)) {
    const { slug, title, category, photos, kids } = row;
    const categoryId = categories.get(category);
    if (!categoryId) throw new Error(`Missing category: ${category}`);
    const key = getPairKey(title);
    const identity = (kids ? "kids:" : "adult:") + (key ?? slug);
    if (keys.has(identity) || slugs.has(slug) || pictures.has(photos[0].sha256)) throw new Error(`Duplicate in batch: ${slug}`);
    keys.add(identity);
    slugs.add(slug);
    pictures.add(photos[0].sha256);
    if (retiredSlugs.has(slug)) throw new Error(`Redirected slug: ${slug}`);
    // The retired Roma youth pages redirect to adult products. Keep their URLs and
    // order history untouched while allowing the dedicated kids category to fill the gap.
    const conflict = existing.find(p => p.slug === slug || slugify(p.title) === slug ||
      (key && !!kids === isKidsProduct(p) && getPairKey(p.title) === key &&
        !(kids && !p.isActive && retiredSlugs.has(p.slug) && p.category?.slug !== category)));
    if (conflict) {
      console.log(`Skip ${slug} (already ${conflict.isActive ? "active" : "inactive"}: ${conflict.slug})`);
      continue;
    }
    for (const { sha256 } of photos) {
      const path = join(cache, sha256);
      if (!existsSync(path) || createHash("sha256").update(readFileSync(path)).digest("hex") !== sha256) {
        throw new Error(`Missing or changed reviewed photo: ${slug} / ${sha256}`);
      }
    }
    pending.push({ ...row, categoryId });
    console.log(`New [${category}] ${title} (${photos.length} photos)`);
  }
  console.log(`${pending.length} new shirts, ${batch.length - pending.length} skipped.`);
  if (!apply || !pending.length) return;
  for (const name of ["NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET",
    "NEXT_PUBLIC_ALGOLIA_PROJECT_ID", "ALGOLIA_WRITE_API_KEY", "NEXT_PUBLIC_ALGOLIA_INDEX"]) {
    if (!process.env[name]) throw new Error(`Missing ${name}`);
  }
  cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  mkdirSync(cache, { recursive: true });
  const log = join(cache, `created-${Date.now()}.jsonl`);
  console.log(`Receipt: ${log}`);
  for (const row of pending) {
    const { title, slug, categoryId, tags, shortDescription, kids, photos, source } = row;
    const images = [];
    for (const [order, { sha256 }] of photos.entries()) {
      const publicId = `2tskits/new-arrivals/${slug}-${order}-${sha256.slice(0, 12)}`;
      const uploaded = await cloudinary.uploader.upload(join(cache, sha256), {
        public_id: publicId, overwrite: false, resource_type: "image",
      });
      if (!uploaded.secure_url || !uploaded.width || !uploaded.height) throw new Error(`Invalid photo: ${slug}`);
      images.push({ url: uploaded.secure_url, alt: title, order });
    }
    const product = await prisma.product.create({
      data: {
        title, slug, categoryId, tags, shortDescription, description: shortDescription,
        price: "34.99", discountedPrice: "29.99", quantity: 100, isActive: true,
        productImages: { create: images },
        productVariants: { create: (kids ? kidsSizes : sizes).map(size => ({
          size, color: "Default", isDefault: size === (kids ? "BAMBINO M" : "M"),
        })) },
      },
    });
    appendFileSync(log, JSON.stringify({ id: product.id, slug, source, images }) + "\n");
    await syncProductToAlgolia(product.id);
    console.log(`Published ${slug}`);
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
