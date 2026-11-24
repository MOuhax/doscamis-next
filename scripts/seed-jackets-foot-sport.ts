// Jackets from the foot-sport.com "veste" collection (Nov 2026) into a new GIACCHE category.
// Front + back image when available. 69.99 crossed out, sold at 59.99.
// Dry run by default; pass --apply to write.
import { config } from "dotenv";
import { Prisma, PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";

config();

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const apply = process.argv.includes("--apply");
const SOURCE = "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/";

// Both prices must exist in the Shopify price variant map (src/lib/shopify.ts)
const PRICE = "69.99";
const SALE_PRICE = "59.99";
const SIZES = ["S", "M", "L", "XL", "XXL"];

type Jacket = { title: string; team: string; images: string[] };

const jackets: Jacket[] = [
  { title: "BRASILE GIACCA ANTIVENTO NERA", team: "Brasile", images: ["veste-bresil-sanziro-braziro-jacket-noir-foot-sport.jpg", "veste-bresil-sanziro-braziro-jacket-noir-foot-sport-2.jpg"] },
  { title: "BRASILE GIACCA ANTIVENTO BLU", team: "Brasile", images: ["veste-bresil-sanziro-braziro-jacket-bleu-foot-sport.jpg"] },
  { title: "BRASILE GIACCA ANTIVENTO ROSA", team: "Brasile", images: ["veste-bresil-itau-sanziro-braziro-jacket-rose-foot-sport.png"] },
  { title: "BRASILE GIACCA ANTIVENTO BIANCA", team: "Brasile", images: ["veste-bresil-sanziro-braziro-jacket-blanc-foot-sport-1.jpg", "veste-bresil-sanziro-braziro-jacket-blanc-foot-sport-2.jpg"] },
  { title: "BRASILE GIACCA ANTIVENTO VERDE MENTA", team: "Brasile", images: ["veste-bresil-sanziro-braziro-jacket-bleu-pistache-foot-sport.jpg", "veste-bresil-sanziro-braziro-jacket-bleu-pistache-foot-sport-2.jpg"] },
  { title: "BRASILE GIACCA IMBOTTITA FULL ZIP", team: "Brasile", images: ["veste-bresil-lewis-hamilton-brazil-full-zipper-padded-jacket-foot-sport.png", "veste-bresil-lewis-hamilton-brazil-full-zipper-padded-jacket-foot-sport-2.png"] },
  { title: "BRASILE GIACCA RETRO BLU NAVY 2022/23", team: "Brasile", images: ["Veste-Bresil-Bleu-Royal-Saison-Jacket-2022-2023-Vintage-Retro-1.jpg", "Veste-Bresil-Bleu-Royal-Saison-Jacket-2022-2023-Vintage-Retro-2.jpg"] },
  { title: "MAROCCO GIACCA ANTIVENTO TRAINING BEIGE 2026/27", team: "Marocco", images: ["Veste-Maroc-Coupe-Vent-Training-Homme-2027-Beige-1.jpg"] },
  { title: "MAROCCO GIACCA ANTIVENTO TRAINING ROSA 2026/27", team: "Marocco", images: ["Veste-Maroc-Coupe-Vent-Training-Homme-2026-2027-Rose-1.jpg"] },
  { title: "MAROCCO GIACCA ANTIVENTO TRAINING NERA 2026/27", team: "Marocco", images: ["Veste-Maroc-Coupe-Vent-Training-Homme-2027-Noir-1.jpg"] },
  { title: "MAROCCO GIACCA ANTIVENTO TRAINING VERDE MENTA 2026/27", team: "Marocco", images: ["Veste-Maroc-Coupe-Vent-Training-Homme-2026-2027-Vert-1.jpg"] },
  { title: "ALGERIA GIACCA ANTIVENTO TRAINING ROSA 2026/27", team: "Algeria", images: ["Veste-Algerie-Coupe-Vent-Training-Homme-2026-2027-Rose-1.jpg"] },
  { title: "ALGERIA GIACCA ANTIVENTO TRAINING BLU NAVY 2026/27", team: "Algeria", images: ["Veste-Algerie-Coupe-Vent-Training-Homme-2026-2027-Bleu-1.jpg"] },
  { title: "ALGERIA GIACCA ANTIVENTO TRAINING VERDE MENTA 2026/27", team: "Algeria", images: ["Veste-Algerie-Coupe-Vent-Training-Homme-2026-2027-Vert-1.jpg"] },
  { title: "ALGERIA GIACCA ANTIVENTO TRAINING BIANCA 2026/27", team: "Algeria", images: ["Veste-Algerie-Coupe-Vent-Training-Homme-2026-2027-Blanc-1.jpg"] },
  { title: "ALGERIA GIACCA ANTIVENTO TRAINING NERA 2026/27", team: "Algeria", images: ["Veste-Algerie-Coupe-Vent-Training-Homme-2026-2027-Noir.jpg"] },
];

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function upload(file: string, slug: string, side: string) {
  const publicId = `2tskits/giacche/${slug}-${side}`;
  try {
    const existing = await cloudinary.api.resource(publicId);
    return existing.secure_url as string;
  } catch {
    const uploaded = await cloudinary.uploader.upload(SOURCE + file, { public_id: publicId, overwrite: false, resource_type: "image" });
    return uploaded.secure_url;
  }
}

async function main() {
  const existingCategory = await prisma.category.findUnique({ where: { slug: "giacche" } });
  if (!existingCategory) console.log(apply ? "Creating GIACCHE category" : "Would create GIACCHE category");
  const category = apply
    ? existingCategory ?? await prisma.category.create({ data: { title: "GIACCHE", slug: "giacche", description: "Giacche e antivento delle squadre e nazionali di calcio" } })
    : existingCategory;

  let created = 0;
  let skipped = 0;
  for (const j of jackets) {
    const slug = slugify(j.title);
    if (await prisma.product.findUnique({ where: { slug } })) {
      console.log(`Skip (exists): ${j.title}`);
      skipped++;
      continue;
    }
    if (!apply || !category) {
      console.log(`Would create ${j.title} (${j.images.length} img)`);
      continue;
    }
    const urls = [];
    for (const [i, file] of j.images.entries()) urls.push(await upload(file, slug, i === 0 ? "front" : "back"));
    await prisma.product.create({ data: {
      title: j.title,
      slug,
      shortDescription: `Giacca ${j.team} - nuovo arrivo`,
      description: `Giacca ${j.team}: ${j.title.toLowerCase()}. Chiusura con zip, ideale per allenamento e tempo libero.`,
      price: new Prisma.Decimal(PRICE),
      discountedPrice: new Prisma.Decimal(SALE_PRICE),
      quantity: 100,
      isActive: true,
      tags: [j.team, "Giacche", "Nuovi Arrivi"],
      categoryId: category.id,
      productImages: { create: urls.map((url, order) => ({ url, alt: `${j.title}${order === 0 ? "" : " - retro"}`, order })) },
      productVariants: { create: SIZES.map((size, index) => ({ color: "Default", size, isDefault: index === 1 })) },
    }});
    created++;
    console.log(`[${created}] Created ${j.title}`);
  }
  console.log(JSON.stringify({ total: jackets.length, created, skipped, apply }, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
