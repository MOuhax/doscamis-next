import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, "..", ".env") });

import { PrismaClient, Prisma } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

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

async function uploadToCloudinary(imageUrl: string): Promise<string> {
  try {
    const urlParts = imageUrl.split("/");
    const filename = urlParts[urlParts.length - 1].split(".")[0];
    const publicId = `2tskits/italia/${filename}`;

    const result = await cloudinary.uploader.upload(imageUrl, {
      public_id: publicId,
      folder: "",
      overwrite: false,
      resource_type: "image",
      transformation: [
        { quality: "auto:best" },
        { fetch_format: "auto" },
      ],
    });

    console.log(`  ✓ Uploaded: ${filename}`);
    return result.secure_url;
  } catch (error: any) {
    if (error.message?.includes("already exists")) {
      const urlParts = imageUrl.split("/");
      const filename = urlParts[urlParts.length - 1].split(".")[0];
      return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/2tskits/italia/${filename}`;
    }
    console.error(`  ✗ Failed: ${error.message}`);
    return imageUrl;
  }
}

// Italia National Team jerseys
const italiaJerseys = [
  // 2025-27 Collection
  { name: "ITALIA FIGC MAGLIA HOME 2025-27", image: "https://calcioitalia.com/media/image/48/72/b2871031e1b6ed5f268f63295f28.jpeg" },
  { name: "ITALIA FIGC MAGLIA AWAY 2026-27", image: "https://calcioitalia.com/media/image/be/d4/0541a9223afa84532c720d97eb93.jpeg" },
  { name: "ITALIA FIGC MAGLIA PORTIERE MANICHE LUNGHE 2025-27", image: "https://calcioitalia.com/media/image/0a/40/c023f43518e00f496dce3ecb21be.jpeg" },
  { name: "ITALIA FIGC MAGLIA MATCH HOME 2025-27", image: "https://calcioitalia.com/media/image/51/b3/f4b4d9aed62d1836e6e6665ab312.jpeg" },
  { name: "ITALIA FIGC MAGLIA BAMBINO HOME 2025-27", image: "https://calcioitalia.com/media/image/29/ce/099869469a37c5b142cc84179acf.jpeg" },
  { name: "ITALIA FIGC MAGLIA PORTIERE BAMBINO 2025-27", image: "https://calcioitalia.com/media/image/28/08/43e51e9c17c04540948a797952e1.jpeg" },
  { name: "ITALIA FIGC MAGLIA ALLENAMENTO BIANCA 2025-27", image: "https://calcioitalia.com/media/image/5d/53/9503336844391dad5997040a5c1d.jpeg" },
  { name: "ITALIA FIGC MAGLIA ALLENAMENTO VERDE 2025-27", image: "https://calcioitalia.com/media/image/43/cf/c0fce05ea5f1718548521765297f.jpeg" },
  { name: "ITALIA FIGC MAGLIA AWAY VERDE 2025-26", image: "https://calcioitalia.com/media/image/74/1e/de251352394119557477195b1040.jpeg" },

  // 2024-25 Collection
  { name: "ITALIA FIGC MAGLIA HOME 2024-25", image: "https://calcioitalia.com/media/image/72/82/2590d62a52e1a2130805997fb8c9.jpeg" },
  { name: "ITALIA FIGC MAGLIA AWAY 2024-25", image: "https://calcioitalia.com/media/image/2e/9c/cef074de4274cf8eceae82907554.jpeg" },
  { name: "ITALIA FIGC MAGLIA AUTENTICA GARA AWAY 2024-25", image: "https://calcioitalia.com/media/image/31/87/49450df5c29977fcfa7d2dea2601.jpeg" },
  { name: "ITALIA FIGC MAGLIA AUTENTICA GARA HOME 2024-25", image: "https://calcioitalia.com/media/image/22/cc/d0815baeac1eda1b709bc0150e2f.jpeg" },
  { name: "ITALIA FIGC MAGLIA AUTENTICA HOME MANICHE LUNGHE 2024-25", image: "https://calcioitalia.com/media/image/c3/b3/2265e0bef07d016a790d4b1dc87e.jpeg" },

  // Special & Retro
  { name: "ITALIA FIGC MAGLIA VINTAGE RETRO 1970", image: "https://calcioitalia.com/media/image/c7/7c/b37f192ef26e44013e6d7c287fb4.jpeg" },
  { name: "ITALIA MAGLIA SINNER NUMERO 1 MONDIALE", image: "https://calcioitalia.com/media/image/e2/51/0cbf13beb4a829854950752aede1.jpeg" },
  { name: "ITALIA FIGC MAGLIA AUTENTICA HOME 2020-21", image: "https://calcioitalia.com/media/image/60/1e/ab4d68510b5f9ef9b0ce791878c6.jpeg" },
  { name: "ITALIA FIGC MAGLIA AUTENTICA 2021 FINALE WEMBLEY", image: "https://calcioitalia.com/media/image/0d/6d/b966fcd2ba75295c2d143b387635.jpeg" },
  { name: "ITALIA FIGC MAGLIA AUTENTICA GARA NUMERATA 2000", image: "https://calcioitalia.com/media/image/1b/d1/9fa1e563de1ad49c0b77d3d33253.jpeg" },

  // 2023 Adidas
  { name: "ITALIA FIGC MAGLIA AWAY ADIDAS 2023", image: "https://calcioitalia.com/media/image/9e/e8/d18c8854902771e6f54f3faca85d.jpeg" },
  { name: "ITALIA FIGC MAGLIA AUTENTICA GARA 2023 ADIDAS", image: "https://calcioitalia.com/media/image/fb/3a/802ccdf20a6fb55ab34975015fff.jpeg" },
  { name: "ITALIA FIGC MAGLIA AUTENTICA GARA AWAY 2023", image: "https://calcioitalia.com/media/image/56/fa/1b9ed280e739161578fb337d3f28.jpeg" },
];

const sizes = ["S", "M", "L", "XL", "XXL"];

async function main() {
  console.log("==========================================");
  console.log("  Italia National Team Jersey Import");
  console.log("==========================================\n");

  // Create the Italia category
  let category = await prisma.category.findFirst({
    where: { title: { equals: "ITALIA", mode: "insensitive" } },
  });

  if (!category) {
    category = await prisma.category.create({
      data: {
        title: "ITALIA",
        slug: "italia",
        description: "Italian National Team FIGC Official Jerseys",
      },
    });
    console.log("Created ITALIA category\n");
  } else {
    console.log(`Found existing ITALIA category (ID: ${category.id})\n`);
  }

  const price = new Prisma.Decimal("34.99");
  let created = 0;
  let skipped = 0;

  for (const jersey of italiaJerseys) {
    const slug = generateSlug(jersey.name);

    const existing = await prisma.product.findUnique({
      where: { slug },
    });

    if (existing) {
      console.log(`Skipping existing: ${jersey.name}`);
      skipped++;
      continue;
    }

    console.log(`Creating: ${jersey.name}`);

    const cloudinaryUrl = await uploadToCloudinary(jersey.image);

    await prisma.product.create({
      data: {
        title: jersey.name,
        slug,
        shortDescription: `Italy FIGC official jersey - Azzurri national team`,
        description: `Official Italy FIGC national team jersey. The iconic Azzurri blue worn by Italian football legends. High-quality replica with authentic design.`,
        price,
        quantity: 100,
        isActive: true,
        tags: ["Italia", "FIGC", "Azzurri", "National Team", "Italy", "Football Jersey"],
        categoryId: category.id,
        productImages: {
          create: [
            {
              url: cloudinaryUrl,
              alt: jersey.name,
              order: 0,
            },
          ],
        },
        productVariants: {
          create: sizes.map((size, index) => ({
            color: "Default",
            size,
            isDefault: index === 1,
          })),
        },
      },
    });

    created++;
  }

  console.log(`\n==========================================`);
  console.log(`  Import Complete!`);
  console.log(`==========================================`);
  console.log(`Created: ${created} products`);
  console.log(`Skipped: ${skipped} existing products`);
  console.log(`Total: ${italiaJerseys.length}`);
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
