// Adds the Boca Juniors home 2026/27 shirt (Dec 2026), same shape as the Nov new arrivals.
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

const TITLE = "BOCA JUNIORS MAGLIA HOME 2026/27";
const SLUG = "boca-juniors-maglia-home-2026-27";
const IMAGE = "https://www.classicfootballshirts.co.uk/pub/media/catalog/product//4/0/4069999984407-1_1gr9y0jdwi2nq7zh.jpg";

async function upload() {
  const publicId = `2tskits/new-arrivals-2026-27/${SLUG}-front`;
  try {
    const existing = await cloudinary.api.resource(publicId);
    return existing.secure_url as string;
  } catch {
    const uploaded = await cloudinary.uploader.upload(IMAGE, { public_id: publicId, overwrite: false, resource_type: "image" });
    return uploaded.secure_url;
  }
}

async function main() {
  const category = await prisma.category.findUnique({ where: { slug: "altri-campionati" } });
  if (!category) throw new Error("Missing category: altri-campionati");
  if (await prisma.product.findUnique({ where: { slug: SLUG } })) {
    console.log(`Skip (exists): ${TITLE}`);
    return;
  }
  if (!apply) {
    console.log(`Would create [altri-campionati] ${TITLE}`);
    return;
  }
  const url = await upload();
  const product = await prisma.product.create({ data: {
    title: TITLE,
    slug: SLUG,
    shortDescription: "Maglia Boca Juniors - nuovo arrivo",
    description: `Maglia Boca Juniors: ${TITLE.toLowerCase()}. Nuovo arrivo della collezione 2026/27, tessuto traspirante e stampa curata in ogni dettaglio.`,
    price: new Prisma.Decimal("34.99"),
    discountedPrice: new Prisma.Decimal("29.99"),
    quantity: 100,
    isActive: true,
    tags: ["Boca Juniors", "Nuovi Arrivi", "2026-27", "Football Jersey"],
    categoryId: category.id,
    productImages: { create: [{ url, alt: TITLE, order: 0 }] },
    productVariants: { create: ["S", "M", "L", "XL", "XXL"].map((size, index) => ({ color: "Default", size, isDefault: index === 1 })) },
  }});
  console.log(`Created ${TITLE} (${product.id})`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
