import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

// ESM-compatible __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
config({ path: join(__dirname, "..", ".env") });

import { PrismaClient, Prisma } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

function generateSlug(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/&/g, "-")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

// All Serie A 2026-27 jerseys scraped from calcioitalia.com
const serieAJerseys = [
  // Page 1
  { name: "FC INTER MAGLIA HOME 2026-27", team: "Inter", image: "https://calcioitalia.com/media/image/60/69/6dc2ef0385c48fa3a9cb0cddbfba.jpeg" },
  { name: "FC INTER MAGLIA LAUTARO HOME 2026-27", team: "Inter", image: "https://calcioitalia.com/media/image/5c/b4/4445c71b01d1a45b72bb57a8da51.jpeg" },
  { name: "FC INTER MAGLIA MATCH HOME 2026-27", team: "Inter", image: "https://calcioitalia.com/media/image/5e/dd/bd3514d5fc65821b206241b8c03a.jpeg" },
  { name: "AC MILAN MAGLIA HOME 2026-27", team: "Milan", image: "https://calcioitalia.com/media/image/4f/4a/426e58d8e28944bab19b4d9dd727.jpeg" },
  { name: "AC MILAN MAGLIA MODRIC HOME 2026-27", team: "Milan", image: "https://calcioitalia.com/media/image/b2/b7/40066a65661fcb3f4c5c42ee4420.jpeg" },
  { name: "AC MILAN MAGLIA AWAY 2026-27", team: "Milan", image: "https://calcioitalia.com/media/image/7a/6e/10181c2d5b913e56d18ffa047a7e.jpeg" },
  { name: "AC MILAN MAGLIA MATCH HOME 2026-27", team: "Milan", image: "https://calcioitalia.com/media/image/2a/40/d2e8ea05c9cf9fae1c97678c9d99.jpeg" },
  { name: "AC MILAN MAGLIA HOME MANICHE LUNGHE 2026-27", team: "Milan", image: "https://calcioitalia.com/media/image/e9/ad/aab2603bde616962210a0a41fb62.jpeg" },
  { name: "AC MILAN MAGLIA MATCH AWAY 2026-27", team: "Milan", image: "https://calcioitalia.com/media/image/8e/cb/be71b813e22870a83ec4b24eef1e.jpeg" },
  { name: "JUVENTUS MAGLIA HOME 2026-27", team: "Juventus", image: "https://calcioitalia.com/media/image/ed/af/dc6f8e7a0dde75bee25f3316c9fb.jpeg" },
  { name: "JUVENTUS MAGLIA YILDIZ HOME 2026-27", team: "Juventus", image: "https://calcioitalia.com/media/image/3d/33/e02bbaf2b7d48fc431610068f431.jpeg" },
  { name: "JUVENTUS MAGLIA MATCH HOME 2026-27", team: "Juventus", image: "https://calcioitalia.com/media/image/fc/34/471d6a1af2cec7e0894945bfabcb.jpeg" },
  { name: "JUVENTUS MAGLIA HOME MANICHE LUNGHE 2026-27", team: "Juventus", image: "https://calcioitalia.com/media/image/09/57/ed807ed8c0de2eff86ee3b5f2a9a.jpeg" },
  { name: "JUVENTUS MAGLIA PORTIERE ARANCIO 2026-27", team: "Juventus", image: "https://calcioitalia.com/media/image/3c/54/f49a2368623202d9ec6fc9b863b5.jpeg" },
  { name: "JUVENTUS MAGLIA MATCH AWAY 2026-27", team: "Juventus", image: "https://calcioitalia.com/media/image/3a/7c/73c21d16e4c0289377d6b3066391.jpeg" },
  { name: "SSC NAPOLI MAGLIA HOME CENTENARIA 2026-27", team: "Napoli", image: "https://calcioitalia.com/media/image/ff/30/af523f6ea80047e4685cde3635b2.jpeg" },
  { name: "FIORENTINA MAGLIA HOME 2026-27", team: "Fiorentina", image: "https://calcioitalia.com/media/image/ab/c7/ecacd46fa9889c1514de54e00272.jpeg" },
  { name: "TORINO FC MAGLIA HOME 2026-27", team: "Torino", image: "https://calcioitalia.com/media/image/14/a5/28965381f5c63651d3b6804f6a4d.jpeg" },
  { name: "FC TORINO MAGLIA AWAY 2026-27", team: "Torino", image: "https://calcioitalia.com/media/image/94/fd/002294def2f0bbfbf7c680678a5c.jpeg" },
  { name: "PARMA MAGLIA HOME 2026-27", team: "Parma", image: "https://calcioitalia.com/media/image/3f/9d/732cb06fa950ac32238a950ae3ca.jpeg" },
  // Page 2
  { name: "SS LAZIO MAGLIA HOME 2026-27", team: "Lazio", image: "https://calcioitalia.com/media/image/bb/90/e2f4235ff9d8a74e265f82047736.jpeg" },
  { name: "SS LAZIO MAGLIA AWAY 2026-27", team: "Lazio", image: "https://calcioitalia.com/media/image/b9/58/a44e0d285f677246d22587c3f868.jpeg" },
  { name: "SS LAZIO MAGLIA 3RD 2026-27", team: "Lazio", image: "https://calcioitalia.com/media/image/80/3f/8467790b3e861aca4d607a8f9e56.jpeg" },
  { name: "BOLOGNA MAGLIA HOME 2026-27", team: "Bologna", image: "https://calcioitalia.com/media/image/ec/2b/dbd32e06ef32d31a16fa1fde1f6e.jpeg" },
  { name: "ATALANTA MAGLIA HOME 2026-27", team: "Atalanta", image: "https://calcioitalia.com/media/image/df/e6/fdab0ec75de6a0f80cc700cd4a0e.jpeg" },
  { name: "ATALANTA MAGLIA AWAY 2026-27", team: "Atalanta", image: "https://calcioitalia.com/media/image/2d/ba/b028d8b0a8545538adce5064461e.jpeg" },
  { name: "PARMA MAGLIA AWAY 2026-27", team: "Parma", image: "https://calcioitalia.com/media/image/6e/84/09a6f17a085897a5f002f293b6c4.jpeg" },
  { name: "FIORENTINA MAGLIA AWAY 2026-27", team: "Fiorentina", image: "https://calcioitalia.com/media/image/e1/f4/0b703b153e3f8ea99adb815534a5.jpeg" },
  { name: "JUVENTUS MAGLIA AWAY 2026-27", team: "Juventus", image: "https://calcioitalia.com/media/image/d2/fe/726f00309e5202c0863cb7d39a57.jpeg" },
  { name: "JUVENTUS MAGLIA PORTIERE VERDE 2026-27", team: "Juventus", image: "https://calcioitalia.com/media/image/5c/34/097932f78b70b3828ecf5f75db28.jpeg" },
  { name: "JUVENTUS MAGLIA AWAY MANICHE LUNGHE 2026-27", team: "Juventus", image: "https://calcioitalia.com/media/image/c9/3c/1ff75aa059601a68e0cd3efe1812.jpeg" },
  { name: "AS ROMA MAGLIA MATCH HOME 2026-27", team: "AS Roma", image: "https://calcioitalia.com/media/image/c1/ef/7cdba577d3bc8dea8ce82a7233bf.jpeg" },
  { name: "AS ROMA MAGLIA HOME LIMITED EDITION 2026-27", team: "AS Roma", image: "https://calcioitalia.com/media/image/e1/1d/2c7342d7d8dead72d7cb76bb70d6.jpeg" },
  { name: "SSC NAPOLI MAGLIA AWAY 2026-27", team: "Napoli", image: "https://calcioitalia.com/media/image/18/1b/4c01989637f5afe59ab347b642d9.jpeg" },
  { name: "AS ROMA MAGLIA AWAY LIMITED EDITION 2026-27", team: "AS Roma", image: "https://calcioitalia.com/media/image/50/dd/5e31a4f850495ed90472bc3c5641.jpeg" },
  { name: "JUVENTUS MAGLIA MATCH 3RD 2026-27", team: "Juventus", image: "https://calcioitalia.com/media/image/d3/d6/d0406ae23e9bb0e340f8c17db24e.jpeg" },
  { name: "JUVENTUS MAGLIA 3RD 2026-27", team: "Juventus", image: "https://calcioitalia.com/media/image/28/aa/cd597a36fa595393a13f4832597a.jpeg" },
  { name: "AC MILAN MAGLIA 3RD 2026-27", team: "Milan", image: "https://calcioitalia.com/media/image/ec/52/eda2322168b21c0d016b930e2646.jpeg" },
  { name: "SSC NAPOLI MAGLIA 3RD 2026-27", team: "Napoli", image: "https://calcioitalia.com/media/image/db/6a/79784012532a394f98c2bfd8f10e.jpeg" },
  // Page 3
  { name: "COMO MAGLIA AWAY 2026-27", team: "Como", image: "https://calcioitalia.com/media/image/72/47/3346873b95a35d3e135d3a09f60b.jpeg" },
  { name: "COMO MAGLIA HOME 2026-27", team: "Como", image: "https://calcioitalia.com/media/image/40/ab/1bfb697d08ce4ce98ea8a50a23bc.jpeg" },
  { name: "FC TORINO MAGLIA 3RD 2026-27", team: "Torino", image: "https://calcioitalia.com/media/image/a0/5c/9ca4ae61af506b521ac19d49d2d5.jpeg" },
  { name: "AS ROMA MAGLIA DYBALA HOME 2026-27", team: "AS Roma", image: "https://calcioitalia.com/media/image/23/cf/ac992d884de0afc43dc101c1b75e.png" },
  { name: "VENEZIA FC MAGLIA AWAY 2026-27", team: "Venezia FC", image: "https://calcioitalia.com/media/image/4a/fe/2f8509cc62545c857411a1d43cad.jpeg" },
  { name: "VENEZIA FC MAGLIA HOME 2026-27", team: "Venezia FC", image: "https://calcioitalia.com/media/image/0c/7a/eb18da99aa53850928d33988495f.jpeg" },
  { name: "FIORENTINA MAGLIA CENTENARIA 2026-27", team: "Fiorentina", image: "https://calcioitalia.com/media/image/0d/c4/185eb7190235c5270fa98ddfe658.jpeg" },
  { name: "GENOA MAGLIA HOME KOMBAT 2026-27", team: "Genoa", image: "https://calcioitalia.com/media/image/fb/f8/ecebec8bfb3ffc98a39589fcc5e2.webp" },
  { name: "PARMA MAGLIA 3RD 2026-27", team: "Parma", image: "https://calcioitalia.com/media/image/29/24/35e52ddc61dafcd15933e9c60d2f.jpeg" },
];

// Standard sizes for jerseys
const sizes = ["S", "M", "L", "XL", "XXL"];

async function main() {
  console.log("Starting Serie A 2026-27 jersey import...");

  // Find or create the Serie A category
  let category = await prisma.category.findFirst({
    where: { title: { equals: "SERIE A", mode: "insensitive" } },
  });

  if (!category) {
    category = await prisma.category.create({
      data: {
        title: "SERIE A",
        slug: "serie-a",
        description: "Serie A Italian Football League Jerseys",
      },
    });
    console.log("Created SERIE A category");
  } else {
    console.log(`Found existing SERIE A category with ID: ${category.id}`);
  }

  const price = new Prisma.Decimal("34.99");
  let created = 0;
  let skipped = 0;

  for (const jersey of serieAJerseys) {
    const slug = generateSlug(jersey.name);

    // Check if product already exists
    const existing = await prisma.product.findUnique({
      where: { slug },
    });

    if (existing) {
      console.log(`Skipping existing: ${jersey.name}`);
      skipped++;
      continue;
    }

    // Create the product with image and variants
    await prisma.product.create({
      data: {
        title: jersey.name,
        slug,
        shortDescription: `${jersey.team} official jersey for the 2026-27 Serie A season`,
        description: `Official ${jersey.team} jersey for the 2026-27 Serie A season. High-quality replica with authentic design.`,
        price,
        quantity: 100,
        isActive: true,
        tags: ["Serie A", "2026-27", jersey.team, "Football Jersey", "Soccer Kit"],
        categoryId: category.id,
        productImages: {
          create: [
            {
              url: jersey.image,
              alt: jersey.name,
              order: 0,
            },
          ],
        },
        productVariants: {
          create: sizes.map((size, index) => ({
            color: "Default",
            size,
            isDefault: index === 1, // M is default
          })),
        },
      },
    });

    console.log(`Created: ${jersey.name}`);
    created++;
  }

  console.log(`\nImport complete!`);
  console.log(`Created: ${created} products`);
  console.log(`Skipped: ${skipped} existing products`);
  console.log(`Total processed: ${serieAJerseys.length}`);
}

main()
  .catch((e) => {
    console.error("Error during import:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
