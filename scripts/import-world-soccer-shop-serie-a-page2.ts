import { config } from "dotenv";
import { Prisma, PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";
import { readFileSync } from "node:fs";

config();

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

type ProductSource = { sourceId: string; title: string };
type Asset = { path: string; url: string };

const products: ProductSource[] = [
  { sourceId: "RV7032440", title: "Inter Milan 26/27 UCL Away Jersey by Nike" },
  { sourceId: "RV7032561", title: "Champions Inter Milan 26/27 Authentic Third Jersey by Nike" },
  { sourceId: "RV7032083", title: "Luka Modric AC Milan 26/27 Long Sleeve Home Jersey by PUMA" },
  { sourceId: "RV7032361", title: "AS Roma 26/27 UCL Third Jersey by adidas" },
  { sourceId: "RV7032077", title: "Luka Modric AC Milan 26/27 Authentic Home Jersey by PUMA" },
  { sourceId: "RV7032080", title: "Luka Modric AC Milan 26/27 Home Jersey by PUMA" },
  { sourceId: "RV7032090", title: "Luka Modric AC Milan 26/27 Authentic Away Jersey by PUMA" },
  { sourceId: "RV7032093", title: "Christian Pulisic AC Milan 26/27 Authentic Third Jersey by PUMA" },
  { sourceId: "RV7032076", title: "Christian Pulisic AC Milan 26/27 Authentic Home Jersey by PUMA" },
  { sourceId: "RV7032094", title: "Luka Modric AC Milan 26/27 Authentic Third Jersey by PUMA" },
  { sourceId: "RV7032359", title: "AS Roma 26/27 Authentic UCL Home Jersey by adidas" },
  { sourceId: "RV7032358", title: "AS Roma 26/27 UCL Home Jersey by adidas" },
  { sourceId: "RV7032072", title: "Kenan Yildiz Juventus 26/27 Authentic Third Jersey by adidas" },
  { sourceId: "RV7032068", title: "Kenan Yildiz Juventus 26/27 Home Jersey by adidas" },
  { sourceId: "RV7032075", title: "Weston Mckennie Juventus 26/27 Third Jersey by adidas" },
  { sourceId: "RV7032566", title: "Federico Dimarco Inter Milan 26/27 Home Jersey by Nike" },
  { sourceId: "RV7032445", title: "Inter Milan 26/27 UCL Long Sleeve Home Jersey by Nike" },
  { sourceId: "RV7032067", title: "Weston Mckennie Juventus 26/27 Authentic Home Jersey by adidas" },
  { sourceId: "RV7032086", title: "Luka Modric AC Milan 26/27 Youth Home Jersey by PUMA" },
  { sourceId: "RV7032074", title: "Kenan Yildiz Juventus 26/27 Third Jersey by adidas" },
  { sourceId: "RV7032096", title: "Luka Modric AC Milan 26/27 Third Jersey by PUMA" },
  { sourceId: "RV7032071", title: "Weston Mckennie Juventus 26/27 Long Sleeve Home Jersey by adidas" },
  { sourceId: "RV7032088", title: "Luka Modric AC Milan 26/27 Youth Away Jersey by PUMA" },
  { sourceId: "RV7032089", title: "Christian Pulisic AC Milan 26/27 Authentic Away Jersey by PUMA" },
  { sourceId: "RV7032092", title: "Luka Modric AC Milan 26/27 Away Jersey by PUMA" },
  { sourceId: "RV7032082", title: "Christian Pulisic AC Milan 26/27 Long Sleeve Home Jersey by PUMA" },
  { sourceId: "RV7032567", title: "Nicolo Barella Inter Milan 26/27 Home Jersey by Nike" },
  { sourceId: "RV7032099", title: "Christian Pulisic AC Milan 26/27 Home Jersey by PUMA" },
  { sourceId: "RV7032078", title: "Pervis Estupinan AC Milan 26/27 Authentic Home Jersey by PUMA" },
  { sourceId: "RV7032095", title: "Christian Pulisic AC Milan 26/27 Third Jersey by PUMA" },
  { sourceId: "RV7032097", title: "Christian Pulisic AC Milan 26/27 Youth Third Jersey by PUMA" },
  { sourceId: "RV7032443", title: "Inter Milan 26/27 UCL Youth Away Jersey by Nike" },
  { sourceId: "RV7032069", title: "Weston Mckennie Juventus 26/27 Home Jersey by adidas" },
  { sourceId: "RV7032085", title: "Christian Pulisic AC Milan 26/27 Youth Home Jersey by PUMA" },
  { sourceId: "RV7032398", title: "AS Roma 26/27 UCL Youth Home Jersey by adidas" },
  { sourceId: "RV7032399", title: "AS Roma 26/27 UCL Youth Third Jersey by adidas" },
  { sourceId: "RV7032091", title: "Christian Pulisic AC Milan 26/27 Away Jersey by PUMA" },
  { sourceId: "RV7032442", title: "Inter Milan 26/27 UCL Third Jersey by Nike" },
  { sourceId: "RV7032444", title: "Inter Milan 26/27 UCL Youth Third Jersey by Nike" },
  { sourceId: "RV7032084", title: "Pervis Estupinan AC Milan 26/27 Long Sleeve Home Jersey by PUMA" },
  { sourceId: "RV7032087", title: "Christian Pulisic AC Milan 26/27 Youth Away Jersey by PUMA" },
  { sourceId: "RV7032360", title: "AS Roma 26/27 UCL Away Jersey by adidas" },
  { sourceId: "RV7026494", title: "Juventus 25/26 UCL Third Jersey by adidas" },
  { sourceId: "RV7026484", title: "Inter Milan 25/26 UCL Authentic Third Jersey by Nike" },
  { sourceId: "RV7026716", title: "Roma 25/26 Away Jersey by adidas" },
  { sourceId: "RV7025278", title: "Christian Pulisic AC Milan 25/26 Authentic Away Jersey by PUMA" },
  { sourceId: "RV7026493", title: "Juventus 25/26 UCL Away Jersey by adidas" },
  { sourceId: "RV7026495", title: "Juventus 25/26 UCL Youth Home Jersey by adidas" },
  { sourceId: "RV7023503", title: "Santiago Gimenez AC Milan 25/26 Home Jersey by PUMA" },
  { sourceId: "RV7023511", title: "Christian Pulisic AC Milan 25/26 Youth Home Jersey by PUMA" },
  { sourceId: "RV7025281", title: "Christian Pulisic AC Milan 25/26 Youth Away Jersey by PUMA" },
  { sourceId: "RV7026490", title: "Juventus 25/26 UCL Authentic Away Jersey by adidas" },
  { sourceId: "RV7025279", title: "Santiago Gimenez AC Milan 25/26 Authentic Away Jersey by PUMA" },
  { sourceId: "RV7023505", title: "Christian Pulisic AC Milan 25/26 Authentic Home Jersey by PUMA" },
  { sourceId: "RV7026486", title: "Inter Milan 25/26 UCL Youth Away Jersey by Nike" },
  { sourceId: "RV7023512", title: "Santiago Gimenez AC Milan 25/26 Youth Home Jersey by PUMA" },
  { sourceId: "RV7026715", title: "Roma 25/26 UEL Home Jersey by adidas" },
  { sourceId: "RV7026496", title: "Juventus 25/26 UCL Youth Away Jersey by adidas" },
  { sourceId: "RV7026488", title: "Inter Milan 25/26 UCL Youth Third Jersey by Nike" },
  { sourceId: "RV7032400", title: "AS Roma 26/27 UCL Youth Away Jersey by adidas" },
  { sourceId: "RV7026497", title: "Juventus 25/26 UCL Youth Third Jersey by adidas" },
  { sourceId: "RV7026720", title: "Roma 25/26 Youth UEL Home Jersey by adidas" },
];

const fallbackBaseSku = new Map([
  ["RV7026496", "A1117188"],
  ["RV7032400", "A1134881"],
  ["RV7026497", "A1117190"],
  ["RV7026720", "A1117204"],
]);

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function sizesFor(title: string) {
  if (/youth|kid's/i.test(title)) return ["YS", "YM", "YL", "YXL"];
  if (/women|crop top/i.test(title)) return ["XS", "S", "M", "L", "XL"];
  return ["S", "M", "L", "XL", "XXL"];
}

function teamFor(title: string) {
  return ["AC Milan", "Inter Milan", "Juventus", "AS Roma", "Roma"].find((team) => title.toLowerCase().includes(team.toLowerCase())) ?? "Serie A";
}

function assetMap(manifestPath: string, exactYouthImagePath: string) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { assets: Asset[] };
  const capturedProducts = products.filter(({ sourceId }) => !fallbackBaseSku.has(sourceId) && sourceId !== "RV7023512");
  if (manifest.assets.length !== capturedProducts.length) {
    throw new Error(`Expected ${capturedProducts.length} captured assets, received ${manifest.assets.length}`);
  }
  const assets = new Map(capturedProducts.map((product, index) => [product.sourceId, manifest.assets[index]]));
  assets.set("RV7023512", { path: exactYouthImagePath, url: "captured-rendered-image" });
  return assets;
}

async function cloudinaryImage(sourceId: string, assets: Map<string, Asset>) {
  const publicId = `2tskits/serie-a/world-soccer-shop/${sourceId.toLowerCase()}`;
  try {
    const existing = await cloudinary.api.resource(publicId);
    return existing.secure_url as string;
  } catch {
    const asset = assets.get(sourceId);
    if (asset) {
      const uploaded = await cloudinary.uploader.upload(asset.path, { public_id: publicId, overwrite: false, resource_type: "image" });
      return uploaded.secure_url;
    }
    const baseSku = fallbackBaseSku.get(sourceId);
    if (!baseSku) throw new Error(`No image source found for ${sourceId}`);
    const base = await cloudinary.api.resource(`2tskits/serie-a/world-soccer-shop/${baseSku.toLowerCase()}`);
    const copied = await cloudinary.uploader.upload(base.secure_url, { public_id: publicId, overwrite: false, resource_type: "image" });
    return copied.secure_url;
  }
}

async function main() {
  const [manifestPath, exactYouthImagePath] = process.argv.slice(2);
  if (!manifestPath || !exactYouthImagePath) throw new Error("Usage: import script <57-image manifest.json> <RV7023512 image path>");
  const assets = assetMap(manifestPath, exactYouthImagePath);
  const category = await prisma.category.upsert({
    where: { slug: "serie-a" },
    update: {},
    create: { title: "SERIE A", slug: "serie-a", description: "Maglie dei club italiani di Serie A" },
  });
  let created = 0;
  let skipped = 0;

  for (const { sourceId, title } of products) {
    const existing = await prisma.product.findFirst({ where: { sku: sourceId } });
    if (existing) {
      if (existing.categoryId !== category.id) await prisma.product.update({ where: { id: existing.id }, data: { categoryId: category.id } });
      skipped++;
      continue;
    }
    const image = await cloudinaryImage(sourceId, assets);
    const team = teamFor(title);
    const sizes = sizesFor(title);
    const competitionTags = ["UCL", "UEL"].filter((competition) => title.includes(competition));
    await prisma.product.create({ data: {
      title,
      slug: `${slugify(title)}-${sourceId.toLowerCase()}`,
      sku: sourceId,
      shortDescription: `Maglia ${team} della collezione Serie A`,
      description: `${title}. Replica di alta qualita per tifosi, salvata sulla CDN Cloudinary.`,
      price: new Prisma.Decimal("34.99"),
      quantity: 100,
      isActive: true,
      tags: ["Serie A", team, "Football Jersey", "World Soccer Shop", ...competitionTags],
      categoryId: category.id,
      productImages: { create: [{ url: image, alt: title, order: 0 }] },
      productVariants: { create: sizes.map((size, index) => ({ color: "Default", size, isDefault: index === Math.min(1, sizes.length - 1) })) },
    } });
    created++;
    console.log(`[${created + skipped}/${products.length}] Created ${sourceId}: ${title}`);
  }

  console.log(JSON.stringify({ page2Products: 67, alreadyImportedStandalone: 5, renderedProducts: products.length, created, skipped }, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
