import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, "..", ".env") });

import { PrismaClient, Prisma } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";

// Initialize Cloudinary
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

// Upload image to Cloudinary
async function uploadToCloudinary(imageUrl: string): Promise<string> {
  try {
    const urlParts = imageUrl.split("/");
    const filename = urlParts[urlParts.length - 1].split(".")[0];
    const publicId = `2tskits/premier-league-2026-27/${filename}`;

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
      return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/2tskits/premier-league-2026-27/${filename}`;
    }
    console.error(`  ✗ Failed: ${error.message}`);
    return imageUrl; // Fallback to original
  }
}

// All Premier League 2026-27 jerseys
const premierLeagueJerseys = [
  // Page 1
  { name: "TOTTENHAM MAGLIA HOME 2026-27", team: "Tottenham", image: "https://calcioitalia.com/media/image/72/10/c348d5b3682713f515f79d3148f4.jpeg" },
  { name: "TOTTENHAM MAGLIA AWAY 2026-27", team: "Tottenham", image: "https://calcioitalia.com/media/image/75/90/714979d3d38a19570bf5ba78bce8.jpeg" },
  { name: "LIVERPOOL MAGLIA HOME 2026-27", team: "Liverpool", image: "https://calcioitalia.com/media/image/9c/60/78184c206257cae150bddee04e77.jpeg" },
  { name: "LIVERPOOL MAGLIA MATCH HOME 2026-27", team: "Liverpool", image: "https://calcioitalia.com/media/image/39/a0/0987febf7febbcf173c4474b6145.jpeg" },
  { name: "CHELSEA MAGLIA HOME 2026-27", team: "Chelsea", image: "https://calcioitalia.com/media/image/55/04/61c9e716e390b805051cef534ff3.jpeg" },
  { name: "CHELSEA MAGLIA PALMER HOME 2026-27", team: "Chelsea", image: "https://calcioitalia.com/media/image/7d/1c/22123998354043644bc572e15968.jpeg" },
  { name: "MANCHESTER CITY MAGLIA HOME 2026-27", team: "Manchester City", image: "https://calcioitalia.com/media/image/24/5b/695bca790b598d26a5edcba575ca.jpeg" },
  { name: "MANCHESTER CITY MAGLIA CHERKI HOME 2026-27", team: "Manchester City", image: "https://calcioitalia.com/media/image/36/1d/39c16e0aa88d85bc5923182bac96.jpeg" },
  { name: "MANCHESTER CITY MAGLIA HAALAND HOME 2026-27", team: "Manchester City", image: "https://calcioitalia.com/media/image/b0/0f/ad51802de643a69530244fac0e0d.jpeg" },
  { name: "MANCHESTER CITY MAGLIA MATCH HOME 2026-27", team: "Manchester City", image: "https://calcioitalia.com/media/image/c6/bf/509dee67caa7241b48f4a2fa895d.jpeg" },
  { name: "MANCHESTER UNITED MAGLIA HOME 2026-27", team: "Manchester United", image: "https://calcioitalia.com/media/image/25/ba/fb92d3047c368d449ff6ef21f6b6.jpeg" },
  { name: "ARSENAL MAGLIA HOME 2026-27", team: "Arsenal", image: "https://calcioitalia.com/media/image/3e/62/3527b689cb3a6a4c26927a11bd49.jpeg" },
  { name: "ARSENAL MAGLIA MATCH HOME 2026-27", team: "Arsenal", image: "https://calcioitalia.com/media/image/d4/c2/b318dcd27a336263cc979d5b1c00.jpeg" },
  { name: "TOTTENHAM MAGLIA TONALI AWAY 2026-27", team: "Tottenham", image: "https://calcioitalia.com/media/image/ca/29/148eccfa969461c4cd7a18f83509.jpeg" },
  { name: "TOTTENHAM MAGLIA TONALI HOME 2026-27", team: "Tottenham", image: "https://calcioitalia.com/media/image/a2/f8/6d8adcc7748e09ac02780b17a824.jpeg" },
  { name: "TOTTENHAM MAGLIA TONALI KIDS HOME 2026-27", team: "Tottenham", image: "https://calcioitalia.com/media/image/11/4d/d1eeb491e5a057b2cdb65c3003a5.jpeg" },
  { name: "MANCHESTER CITY MAGLIA AWAY 2026-27", team: "Manchester City", image: "https://calcioitalia.com/media/image/c7/31/e5e006f907f4021aa0d52e924332.jpeg" },
  { name: "MANCHESTER UNITED MAGLIA AWAY 2026-27", team: "Manchester United", image: "https://calcioitalia.com/media/image/b4/9a/29f13e58d22f5230c0e469b7f4e2.jpeg" },
  { name: "LIVERPOOL MAGLIA AWAY 2026-27", team: "Liverpool", image: "https://calcioitalia.com/media/image/60/5f/70586c37f23e103a8e837fae74d3.jpeg" },
  { name: "MANCHESTER UNITED MAGLIA 3RD 2026-27", team: "Manchester United", image: "https://calcioitalia.com/media/image/d5/a7/195870187564c041925b5bc7203b.jpeg" },
  // Page 2
  { name: "MANCHESTER CITY MAGLIA 3RD 2026-27", team: "Manchester City", image: "https://calcioitalia.com/media/image/55/0a/022b001ab070a7edeba113600d2f.jpeg" },
  { name: "TOTTENHAM MAGLIA 3RD 2026-27", team: "Tottenham", image: "https://calcioitalia.com/media/image/fc/35/d28d2c6d67b632fef76cdc2ab28e.jpeg" },
  { name: "CHELSEA MAGLIA AWAY 2026-27", team: "Chelsea", image: "https://calcioitalia.com/media/image/3f/3f/db73a707dd08137115dabcd26df2.jpeg" },
];

const sizes = ["S", "M", "L", "XL", "XXL"];

async function main() {
  console.log("==========================================");
  console.log("  Premier League 2026-27 Jersey Import");
  console.log("==========================================\n");

  // Find or create the Premier League category
  let category = await prisma.category.findFirst({
    where: { title: { equals: "PREMIER LEAGUE", mode: "insensitive" } },
  });

  if (!category) {
    category = await prisma.category.create({
      data: {
        title: "PREMIER LEAGUE",
        slug: "premier-league",
        description: "Premier League English Football Jerseys",
      },
    });
    console.log("Created PREMIER LEAGUE category\n");
  } else {
    console.log(`Found existing PREMIER LEAGUE category (ID: ${category.id})\n`);
  }

  const price = new Prisma.Decimal("34.99");
  let created = 0;
  let skipped = 0;

  for (const jersey of premierLeagueJerseys) {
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

    // Upload image to Cloudinary first
    const cloudinaryUrl = await uploadToCloudinary(jersey.image);

    await prisma.product.create({
      data: {
        title: jersey.name,
        slug,
        shortDescription: `${jersey.team} official jersey for the 2026-27 Premier League season`,
        description: `Official ${jersey.team} jersey for the 2026-27 Premier League season. High-quality replica with authentic design.`,
        price,
        quantity: 100,
        isActive: true,
        tags: ["Premier League", "2026-27", jersey.team, "Football Jersey", "Soccer Kit"],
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
  console.log(`Total: ${premierLeagueJerseys.length}`);
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
