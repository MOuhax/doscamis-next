// Kids version of SSC NAPOLI MAGLIA HOME CENTENARIA 2026/27, reusing the adult shirt's image.
// Same price, sizes and tags as the other kids shirts in completini-bambino.
// Dry run by default; pass --apply to write.
import { config } from "dotenv";
import { Prisma, PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

config();

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const apply = process.argv.includes("--apply");

const SOURCE_SLUG = "ssc-napoli-maglia-home-centenaria-2026-27";
const TITLE = "SSC NAPOLI MAGLIA BAMBINO HOME CENTENARIA 2026/27";
const SLUG = "ssc-napoli-maglia-bambino-home-centenaria-2026-27";
const SIZES = ["BAMBINO S", "BAMBINO M", "BAMBINO L", "BAMBINO XL"];

async function main() {
  const category = await prisma.category.findUnique({ where: { slug: "completini-bambino" } });
  if (!category) throw new Error("Missing category: completini-bambino");
  const source = await prisma.product.findUnique({ where: { slug: SOURCE_SLUG }, include: { productImages: { orderBy: { order: "asc" }, take: 1 } } });
  if (!source?.productImages[0]) throw new Error(`Missing source product or image: ${SOURCE_SLUG}`);

  if (await prisma.product.findUnique({ where: { slug: SLUG } })) {
    console.log(`Skip (exists): ${TITLE}`);
    return;
  }
  if (!apply) {
    console.log(`Would create ${TITLE} -> ${SLUG} with ${source.productImages[0].url}`);
    return;
  }

  await prisma.product.create({ data: {
    title: TITLE,
    slug: SLUG,
    shortDescription: "Maglia calcio bambino Napoli - 2026/27",
    description: "Maglia calcio per bambini Napoli home centenaria 2026/27. Tessuto traspirante e stampa curata in ogni dettaglio.",
    price: new Prisma.Decimal("34.99"),
    discountedPrice: new Prisma.Decimal("29.99"),
    quantity: 100,
    isActive: true,
    tags: ["Kids", "Napoli", "Maglia", "2026-27", "Home"],
    categoryId: category.id,
    productImages: { create: [{ url: source.productImages[0].url, alt: TITLE, order: 0 }] },
    productVariants: { create: SIZES.map((size, index) => ({ color: "Default", size, isDefault: index === 1 })) },
  }});
  console.log(`Created ${TITLE}`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
