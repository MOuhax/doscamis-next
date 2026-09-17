import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";
import * as dotenv from "dotenv";

dotenv.config();

// Initialize Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Initialize Prisma
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

// Track progress
let uploaded = 0;
let skipped = 0;
let failed = 0;

// Upload image to Cloudinary
async function uploadToCloudinary(
  imageUrl: string,
  folder: string
): Promise<string | null> {
  try {
    // Skip if already on Cloudinary
    if (imageUrl.includes("cloudinary.com")) {
      skipped++;
      return imageUrl;
    }

    // Skip empty URLs
    if (!imageUrl || imageUrl.trim() === "") {
      skipped++;
      return null;
    }

    // Extract filename for public_id
    const urlParts = imageUrl.split("/");
    const filename = urlParts[urlParts.length - 1].split(".")[0];
    const publicId = `2tskits/${folder}/${filename}`;

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(imageUrl, {
      public_id: publicId,
      folder: "", // Already included in public_id
      overwrite: false, // Don't re-upload existing
      resource_type: "image",
      transformation: [
        { quality: "auto:best" },
        { fetch_format: "auto" },
      ],
    });

    uploaded++;
    console.log(`  ✓ Uploaded: ${filename}`);
    return result.secure_url;
  } catch (error: any) {
    // If already exists, get the URL
    if (error.message?.includes("already exists")) {
      const urlParts = imageUrl.split("/");
      const filename = urlParts[urlParts.length - 1].split(".")[0];
      skipped++;
      return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/2tskits/${folder}/${filename}`;
    }

    failed++;
    console.error(`  ✗ Failed to upload ${imageUrl}: ${error.message}`);
    return null;
  }
}

// Migrate ProductImage records with calcioitalia.com URLs
async function migrateProductImages() {
  console.log("\n=== Migrating Serie A Product Images ===");

  const images = await prisma.productImage.findMany({
    where: {
      url: {
        contains: "calcioitalia.com",
      },
    },
    select: {
      id: true,
      url: true,
      product: {
        select: {
          title: true,
        },
      },
    },
  });

  console.log(`Found ${images.length} images from calcioitalia.com to migrate\n`);

  const batchSize = 5; // Process 5 at a time to avoid rate limits

  for (let i = 0; i < images.length; i += batchSize) {
    const batch = images.slice(i, i + batchSize);

    await Promise.all(
      batch.map(async (image) => {
        console.log(`Processing: ${image.product.title}`);
        const newUrl = await uploadToCloudinary(image.url, "serie-a-2026-27");

        if (newUrl && newUrl !== image.url) {
          await prisma.productImage.update({
            where: { id: image.id },
            data: { url: newUrl },
          });
        }
      })
    );

    // Small delay between batches
    if (i + batchSize < images.length) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

// Main migration function
async function main() {
  console.log("==========================================");
  console.log("  Serie A Image Migration to Cloudinary");
  console.log("==========================================");
  console.log(`Cloud: ${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}`);
  console.log("");

  try {
    await migrateProductImages();

    console.log("\n==========================================");
    console.log("  Migration Complete!");
    console.log("==========================================");
    console.log(`Uploaded: ${uploaded}`);
    console.log(`Skipped:  ${skipped}`);
    console.log(`Failed:   ${failed}`);
    console.log("");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
