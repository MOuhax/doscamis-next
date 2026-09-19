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
    let filename = urlParts[urlParts.length - 1].split("?")[0].split(".")[0];
    // Clean up filename
    filename = filename.replace(/[^a-zA-Z0-9_-]/g, "_").substring(0, 50);
    const publicId = `2tskits/la-liga/${filename}`;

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
      let filename = urlParts[urlParts.length - 1].split("?")[0].split(".")[0];
      filename = filename.replace(/[^a-zA-Z0-9_-]/g, "_").substring(0, 50);
      console.log(`  ✓ Already exists: ${filename}`);
      return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/2tskits/la-liga/${filename}`;
    }
    console.error(`  ✗ Failed: ${error.message}`);
    return imageUrl;
  }
}

// La Liga jerseys - Only 2024/25, 2025/26, 2026/27 seasons
const laLigaJerseys = [
  // Real Betis
  { name: "MAGLIA REAL BETIS CASA 2024-25", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/real-betis-24-25-i-home-jersey-fan-version-1.jpg?v=1753652479" },

  // Malaga CF
  { name: "MAGLIA MALAGA CF CASA 2025-26", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/58b6df5c.png?v=1753652446" },

  // Barcelona
  { name: "MAGLIA BARCELLONA CASA 2025-26", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/26-home-authentic-jersey-with-patch_ss5_p-203120002_pv-1_u-u9f3t2texnn71xqdwo2b_v-9qu70mlt5cf45ajeadgt_700x_bded3c44-a5e9-4007-a58c-08e77fb55114.webp?v=1763839952" },

  // Real Madrid
  { name: "MAGLIA REAL MADRID TRASFERTA PLAYER 2025-26", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/www.imagehandler_1872a574-490a-492e-ae58-778376d4288e.webp?v=1753652539" },
  { name: "MAGLIA REAL MADRID CASA PLAYER 2025-26", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/www.imagehandler_c8bd17be-015e-496b-9b92-e53e6b57b1e5.webp?v=1753652537" },
  { name: "MAGLIA REAL MADRID MBAPPE TERZA 2024-25", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/kylian-mbappe-real-madrid-24-25-iii-third-jersey-fan-version-1_47ed3dd7-a345-4e34-9841-dc5fc4f8e1a6.jpg?v=1753652554" },

  // Valencia
  { name: "MAGLIA VALENCIA CF CASA 2024-25", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/valencia-24-25-i-home-jersey-fan-version-1.jpg?v=1753652680" },

  // Atletico Madrid
  { name: "MAGLIA ATLETICO MADRID TERZA 2024-25", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/atletico-madrid-24-25-iii-third-jersey-fan-version-1.jpg?v=1753641111" },
  { name: "MAGLIA ATLETICO MADRID TRASFERTA 2025-26", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/www.imagehandler_d116247c-b3d0-492c-84c1-050f1ec434d2.webp?v=1753641112" },
  { name: "MAGLIA ATLETICO MADRID CASA 2024-25", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/atletico-madrid-24-25-i-home-jersey-fan-version-1.jpg?v=1753641110" },
  { name: "MAGLIA ATLETICO MADRID CASA 2025-26", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/www.imagehandler_4fbc94a7-faeb-4656-aa7a-da241387fe8b.webp?v=1753641110" },
  { name: "MAGLIA ATLETICO MADRID TRASFERTA PLAYER 2025-26", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/www.imagehandler_71ea115d-246c-4534-994e-6bc8b8501700.webp?v=1753641111" },
  { name: "MAGLIA ATLETICO MADRID CASA PLAYER 2025-26", image: "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/www.imagehandler_d91f111c-f1d9-402e-b4ff-0bcfac1cbb0f.webp?v=1753641111" },
];

const sizes = ["S", "M", "L", "XL", "XXL"];

async function main() {
  console.log("==========================================");
  console.log("  La Liga Jersey Import");
  console.log("==========================================\n");

  // Find or create the La Liga category
  let category = await prisma.category.findFirst({
    where: { slug: "la-liga" },
  });

  if (!category) {
    category = await prisma.category.create({
      data: {
        title: "LA LIGA",
        slug: "la-liga",
        description: "La Liga Spanish Football League Jerseys - Real Madrid, Barcelona, Atletico Madrid and more",
      },
    });
    console.log("Created LA LIGA category\n");
  } else {
    console.log(`Found existing LA LIGA category (ID: ${category.id})\n`);
  }

  const price = new Prisma.Decimal("34.99");
  let created = 0;
  let skipped = 0;

  for (const jersey of laLigaJerseys) {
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

    // Extract team name for tags
    const teamMatch = jersey.name.match(/MAGLIA\s+([A-Z\s]+?)\s+(CASA|TRASFERTA|TERZA|MBAPPE)/i);
    const teamName = teamMatch ? teamMatch[1].trim() : "La Liga Team";

    await prisma.product.create({
      data: {
        title: jersey.name,
        slug,
        shortDescription: `Maglia ${teamName} La Liga - Replica ufficiale`,
        description: `Maglia ufficiale ${teamName} della La Liga spagnola. Design autentico con materiali di alta qualità. Perfetta per i tifosi del calcio spagnolo.`,
        price,
        quantity: 100,
        isActive: true,
        tags: ["La Liga", teamName, "Spanish League", "Football Jersey", "Spain"],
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
  console.log(`Total: ${laLigaJerseys.length}`);
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
