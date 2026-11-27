// SSC Napoli kids home kit 2026/27 from calcioitalia.com/it_IT/products/ssc-napoli-completo-bambino-home-2026-27 (Nov 2026).
// First image only. Shirt + shorts without socks, so priced below the full kids kits (39.99 / 34.99).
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

const TITLE = "SSC NAPOLI COMPLETINO BAMBINO HOME 2026/27";
const SLUG = "ssc-napoli-completino-bambino-home-2026-27";
const IMAGE = "https://calcioitalia.com/media/image/13/5a/91fa3390950cfad07ff3528d623d.jpeg";
const SIZES = ["BAMBINO S", "BAMBINO M", "BAMBINO L", "BAMBINO XL"];

async function main() {
  const category = await prisma.category.findUnique({ where: { slug: "completini-bambino" } });
  if (!category) throw new Error("Missing category: completini-bambino");

  if (await prisma.product.findUnique({ where: { slug: SLUG } })) {
    console.log(`Skip (exists): ${TITLE}`);
    return;
  }
  if (!apply) {
    console.log(`Would create ${TITLE} -> ${SLUG}`);
    return;
  }

  const uploaded = await cloudinary.uploader.upload(IMAGE, {
    public_id: `2tskits/completini-bambino/${SLUG}`,
    overwrite: false,
    resource_type: "image",
  });

  await prisma.product.create({ data: {
    title: TITLE,
    slug: SLUG,
    shortDescription: "Completino calcio bambino Napoli - maglia + pantaloncini",
    description: "Completino calcio per bambini Napoli. Include maglia e pantaloncini.",
    price: new Prisma.Decimal("39.99"),
    discountedPrice: new Prisma.Decimal("34.99"),
    quantity: 100,
    isActive: true,
    tags: ["Kids", "Napoli", "Kit Calcio", "2026-27", "Home"],
    categoryId: category.id,
    productImages: { create: [{ url: uploaded.secure_url, alt: TITLE, order: 0 }] },
    productVariants: { create: SIZES.map((size, index) => ({ color: "Default", size, isDefault: index === 1 })) },
  }});
  console.log(`Created ${TITLE}`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
