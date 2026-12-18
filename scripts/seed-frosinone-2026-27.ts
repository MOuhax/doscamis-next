// Frosinone 2026/27 away, third and special shirts from store.frosinonecalcio.com (Dec 2026).
// The home shirt is already in the catalog (seed-serie-a-2026-27-calcioitalia-2.ts), same design.
// Front image only. Dry run by default; pass --apply to write.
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
const SOURCE = "https://cdn.shopify.com/s/files/1/1095/4892/9363/files/";

type Jersey = { title: string; slug: string; type: "Away" | "Third" | "Special"; image: string };

const jerseys: Jersey[] = [
  { title: "FROSINONE MAGLIA AWAY 2026/27", slug: "frosinone-maglia-away-2026-27", type: "Away", image: "MAGLIA-26-27-2-scaled.png" },
  { title: "FROSINONE MAGLIA THIRD 2026/27", slug: "frosinone-maglia-third-2026-27", type: "Third", image: "MAGLIA-THIRD-26-27-2-scaled.png" },
  { title: "FROSINONE MAGLIA SPECIAL EDITION 2026/27", slug: "frosinone-maglia-special-edition-2026-27", type: "Special", image: "Frosinone_special_kit_26-27_1.png" },
];

// Same price and sizes as the rest of the Serie A 2026/27 shirts.
const PRICE = "34.99";
const DISCOUNTED_PRICE = "29.99";
const SIZES = ["S", "M", "L", "XL", "XXL"];

async function upload(file: string, slug: string) {
  const publicId = `2tskits/serie-a-2026-27/${slug}-front`;
  try {
    const existing = await cloudinary.api.resource(publicId);
    return existing.secure_url as string;
  } catch {
    const uploaded = await cloudinary.uploader.upload(SOURCE + file, { public_id: publicId, overwrite: false, resource_type: "image" });
    return uploaded.secure_url;
  }
}

async function main() {
  const category = await prisma.category.findUnique({ where: { slug: "serie-a" } });
  if (!category) throw new Error("Missing category: serie-a");

  for (const j of jerseys) {
    if (await prisma.product.findUnique({ where: { slug: j.slug } })) {
      console.log(`Skip (exists): ${j.title}`);
      continue;
    }
    if (!apply) {
      console.log(`Would create ${j.title} -> ${j.slug}`);
      continue;
    }
    const url = await upload(j.image, j.slug);
    const label = j.type === "Special" ? "special edition" : j.type.toLowerCase();
    const product = await prisma.product.create({ data: {
      title: j.title,
      slug: j.slug,
      shortDescription: `Maglia Frosinone ${label} - Serie A 2026/27`,
      description: `Maglia Frosinone per la stagione di Serie A 2026/27: ${j.title.toLowerCase()}. Tessuto traspirante e stampa curata in ogni dettaglio.`,
      price: new Prisma.Decimal(PRICE),
      discountedPrice: new Prisma.Decimal(DISCOUNTED_PRICE),
      quantity: 100,
      isActive: true,
      tags: ["Serie A", "2026-27", "Frosinone", "Kit Calcio", j.type === "Special" ? "Special Edition" : j.type, "Nuovi Arrivi"],
      categoryId: category.id,
      productImages: { create: [{ url, alt: j.title, order: 0 }] },
      productVariants: { create: SIZES.map((size, index) => ({ color: "Default", size, isDefault: index === 1 })) },
    }});
    console.log(`Created ${j.title} (${product.id})`);
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
