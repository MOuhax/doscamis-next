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

type Asset = { path: string; url: string };
const localAssets = new Map<string, Asset>();
for (const manifestPath of process.argv.slice(2)) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as { assets: Asset[] };
  for (const asset of manifest.assets) {
    const sourceId = new URL(asset.url).searchParams.get("img")?.replace(/000$/, "");
    if (!sourceId) continue;
    const current = localAssets.get(sourceId);
    if (!current || (current.url.includes("&l") && !asset.url.includes("&l"))) localAssets.set(sourceId, asset);
  }
}

const products: Array<[string, string]> = [
  ["A1143322", "Fiorentina 26/27 Home Jersey by JOMA"], ["A1135644", "Inter Milan 26/27 Long Sleeve Home Jersey by Nike"],
  ["A1134744", "AS Roma 26/27 Away Jersey by adidas"], ["A1137591", "Puma AC Milan x Slam Jam Jersey 25/26"],
  ["A1134781", "Men's Replica adidas Juventus Third Jersey 26/27"], ["A1133932", "AC Milan 26/27 Home Jersey by PUMA"],
  ["A1135655", "Inter Milan 26/27 Authentic Third Jersey by Nike"], ["A1133931", "AC Milan 26/27 Authentic Home Jersey by PUMA"],
  ["A1135648", "Inter Milan 26/27 Away Jersey by Nike"], ["A1133997", "Christian Pulisic AC Milan 26/27 Home Jersey by PUMA"],
  ["A1132273", "Juventus 26/27 Long Sleeve Home Jersey by adidas"], ["A1135219", "Juventus 26/27 Crop Top Away Jersey by adidas"],
  ["A1116880", "Juventus 25/26 Third Jersey by adidas"], ["A1135663", "Inter Milan 26/27 Third Jersey by Nike"],
  ["A1121600", "Inter Milan 25/26 Authentic Third Jersey by Nike"], ["A1133959", "AC Milan 26/27 Youth Home Jersey by PUMA"],
  ["A1133960", "AC Milan 26/27 Youth Away Jersey by PUMA"], ["A1127310", "Juventus 2026 Authentic Studio Sgura Jersey by adidas"],
  ["A1117190", "Juventus 25/26 Youth Third Jersey by adidas"], ["A1117102", "Juventus 25/26 Women's Away Jersey by adidas"],
  ["A1119809", "AC Milan 25/26 Youth Third Jersey by PUMA"], ["A1117100", "Juventus 25/26 Women's Home Jersey by adidas"],
  ["A1128893", "Inter Milan 2026 Fourth Jersey by Nike"], ["A1116878", "Juventus 25/26 Away Jersey by adidas"],
  ["A1116786", "Roma 25/26 Away Jersey by adidas"], ["A1143323", "Fiorentina 26/27 Away Jersey by JOMA"],
  ["A1137410", "Lazio 26/27 Third Jersey by Mizuno"], ["A1135697", "Inter Milan 26/27 Youth Third Jersey by Nike"],
  ["A1138147", "Bologna 26/27 Home Jersey by Macron"], ["A1137409", "Lazio 26/27 Away Jersey by Mizuno"],
  ["A1132788", "Atalanta 26/27 Home Jersey by New Balance"], ["A1132787", "Atalanta 26/27 Away Jersey by New Balance"],
  ["A1134041", "Palermo 26/27 Home Jersey by PUMA"], ["A1134880", "AS Roma 26/27 Youth Third Jersey by adidas"],
  ["A1134042", "Men's Replica Puma Palermo Away Jersey 26/27"], ["A1134784", "Juventus 26/27 Long Sleeve Away Jersey by adidas"],
  ["A1137590", "AC Milan 2026 Slam Jam Fourth Jersey by PUMA"], ["A1116784", "Roma 25/26 Home Jersey by adidas"],
  ["A1134783", "Juventus 26/27 Away Jersey by adidas"], ["A1118180", "AC Milan 25/26 Home Jersey by PUMA"],
  ["A1118176", "AC Milan 25/26 Authentic Home Jersey by PUMA"], ["A1119739", "AC Milan 25/26 Authentic Third Jersey by PUMA"],
  ["A1128868", "Inter Milan 2026 Authentic Fourth Jersey by Nike"], ["A1134740", "Juventus 26/27 Authentic Away Jersey by adidas"],
  ["A1119743", "AC Milan 25/26 Authentic Away Jersey by PUMA"], ["A1130600", "Inter Milan 26/27 Home Jersey by Nike"],
  ["A1119741", "AC Milan 25/26 Third Jersey by PUMA"], ["A1114999", "Inter Milan 25/26 Away Jersey by Nike"],
  ["A1130612", "Inter Milan 26/27 Authentic Home Jersey by Nike"], ["A1135652", "Inter Milan 26/27 Authentic Away Jersey by Nike"],
  ["A1125648", "Lazio 25/26 Third Jersey by Mizuno"], ["A1133935", "AC Milan 26/27 Authentic Away Jersey by PUMA"],
  ["A1116762", "Juventus 25/26 Authentic Away Jersey by adidas"], ["A1133937", "AC Milan 26/27 Authentic Third Jersey by PUMA"],
  ["A1134739", "Men's Authentic adidas Juventus Third Jersey 26/27"], ["A1133936", "AC Milan 26/27 Away Jersey by PUMA"],
  ["A1133933", "AC Milan 26/27 Long Sleeve Home Jersey by PUMA"], ["A1117186", "Juventus 25/26 Youth Home Jersey by adidas"],
  ["A1132257", "Juventus 26/27 Authentic Home Jersey by adidas"], ["A1118184", "AC Milan 25/26 Youth Home Jersey by PUMA"],
  ["A1134881", "AS Roma 26/27 Youth Away Jersey by adidas"], ["A1128900", "Inter Milan 2026 Youth Fourth Jersey by Nike"],
  ["A1130608", "Nike Inter Milan Long Sleeve Goalkeeper Jersey 26/27"], ["A1117204", "Roma 25/26 Youth Home Jersey by adidas"],
  ["A1132255", "AS Roma 26/27 Home Jersey by adidas"], ["A1115107", "Inter Milan 25/26 Youth Away Jersey by Nike"],
  ["A1134843", "Juventus 26/27 Women's Away Jersey by adidas"], ["A1135690", "Inter Milan 26/27 Youth Away Jersey by Nike"],
  ["A1121648", "Inter Milan 25/26 Youth Third Jersey by Nike"], ["A1134049", "Puma AC Milan Long Sleeve King Jersey 26/27"],
  ["A1132264", "AS Roma 26/27 Authentic Home Jersey by adidas"], ["A1121992", "Nike Inter Milan Youth Pre Match Training Jersey 3 25/26"],
  ["A1133938", "AC Milan 26/27 Third Jersey by PUMA"], ["A1130707", "Inter Milan 26/27 Youth Home Jersey by Nike"],
  ["A1117188", "Juventus 25/26 Youth Away Jersey by adidas"], ["A1119795", "AC Milan 25/26 Women's Third Jersey by PUMA"],
  ["A1132305", "Juventus 26/27 Youth Home Jersey by adidas"], ["A1119811", "AC Milan 25/26 Youth Away Jersey by PUMA"],
  ["A1131113", "Nike Inter Milan Youth Pre Match Training Jersey 1 26/27"], ["A1115055", "Inter Milan 25/26 Women's Away Jersey by Nike"],
  ["A1132294", "Juventus 26/27 Women's Home Jersey by adidas"], ["A1132490", "Juventus 26/27 Crop Top Home Jersey by adidas"],
  ["A1133961", "AC Milan 26/27 Youth Third Jersey by PUMA"], ["A1132300", "AS Roma 26/27 Youth Home Jersey by adidas"],
  ["A1134871", "Juventus 26/27 Youth Away Jersey by adidas"], ["A1135246", "Kid's Replica adidas Juventus Third Jersey 26/27"],
  ["A1130676", "Inter Milan 26/27 Women's Home Jersey by Nike"], ["A1133970", "AC Milan 26/27 Women's Home Jersey by PUMA"],
  ["A1133971", "AC Milan 26/27 Women's Third Jersey by PUMA"], ["A1134842", "Women's Replica adidas Juventus Third Jersey 26/27"],
];

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function sizesFor(title: string) {
  if (/youth|kid's/i.test(title)) return ["YS", "YM", "YL", "YXL"];
  if (/women|crop top/i.test(title)) return ["XS", "S", "M", "L", "XL"];
  return ["S", "M", "L", "XL", "XXL"];
}

function teamFor(title: string) {
  return ["AC Milan", "Inter Milan", "Juventus", "AS Roma", "Roma", "Fiorentina", "Lazio", "Bologna", "Atalanta", "Palermo"].find((team) => title.toLowerCase().includes(team.toLowerCase())) ?? "Serie A";
}

async function imageFor(sourceId: string) {
  const publicId = `2tskits/serie-a/world-soccer-shop/${sourceId.toLowerCase()}`;
  try {
    const existing = await cloudinary.api.resource(publicId);
    return existing.secure_url as string;
  } catch {
    const localAsset = localAssets.get(sourceId);
    if (!localAsset) throw new Error(`No captured image found for ${sourceId}`);
    const uploaded = await cloudinary.uploader.upload(localAsset.path, { public_id: publicId, overwrite: false, resource_type: "image" });
    return uploaded.secure_url;
  }
}

async function main() {
  const category = await prisma.category.upsert({
    where: { slug: "serie-a" },
    update: {},
    create: { title: "SERIE A", slug: "serie-a", description: "Maglie dei club italiani di Serie A" },
  });
  let created = 0;
  let skipped = 0;

  for (const [sourceId, title] of products) {
    const existing = await prisma.product.findFirst({ where: { sku: sourceId } });
    if (existing) {
      if (existing.categoryId !== category.id) await prisma.product.update({ where: { id: existing.id }, data: { categoryId: category.id } });
      skipped++;
      continue;
    }
    const image = await imageFor(sourceId);
    const team = teamFor(title);
    const sizes = sizesFor(title);
    await prisma.product.create({ data: {
      title,
      slug: `${slugify(title)}-${sourceId.toLowerCase()}`,
      sku: sourceId,
      shortDescription: `Maglia ${team} della collezione Serie A`,
      description: `${title}. Replica di alta qualità per tifosi, salvata sulla CDN Cloudinary.`,
      price: new Prisma.Decimal("34.99"),
      quantity: 100,
      isActive: true,
      tags: ["Serie A", team, "Football Jersey", "World Soccer Shop"],
      categoryId: category.id,
      productImages: { create: [{ url: image, alt: title, order: 0 }] },
      productVariants: { create: sizes.map((size, index) => ({ color: "Default", size, isDefault: index === Math.min(1, sizes.length - 1) })) },
    }});
    created++;
    console.log(`[${created + skipped}/${products.length}] Created ${sourceId}: ${title}`);
  }
  console.log(JSON.stringify({ sourceProducts: 163, standaloneProducts: products.length, renderedCustomizationVariants: 73, created, skipped }, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
