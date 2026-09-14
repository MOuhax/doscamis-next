import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";
import * as crypto from "crypto";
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

// WooCommerce API
const WOOCOMMERCE_URL = process.env.WOOCOMMERCE_URL;
const CONSUMER_KEY = process.env.WOOCOMMERCE_CONSUMER_KEY;
const CONSUMER_SECRET = process.env.WOOCOMMERCE_CONSUMER_SECRET;

let uploaded = 0;
let skipped = 0;
let failed = 0;

async function wcFetch(endpoint: string, params: Record<string, string> = {}) {
  const url = new URL(`${WOOCOMMERCE_URL}/wp-json/wc/v3/${endpoint}`);
  url.searchParams.set("consumer_key", CONSUMER_KEY!);
  url.searchParams.set("consumer_secret", CONSUMER_SECRET!);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(url.toString(), { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`WooCommerce API error: ${response.status}`);
    }

    const totalPages = response.headers.get("X-WP-TotalPages");
    const data = await response.json();
    return { data, totalPages: Number(totalPages) };
  } catch (error: any) {
    clearTimeout(timeout);
    throw error;
  }
}

function generatePublicId(imageUrl: string, productSlug: string, index: number): string {
  const urlHash = crypto.createHash("md5").update(imageUrl).digest("hex").substring(0, 8);
  const cleanSlug = productSlug.replace(/[^a-z0-9-]/gi, "-").substring(0, 50);
  return `2tskits/gallery/${cleanSlug}-${index}-${urlHash}`;
}

async function uploadToCloudinary(imageUrl: string, publicId: string): Promise<string | null> {
  try {
    // Check if already on Cloudinary
    if (imageUrl.includes("cloudinary.com")) {
      skipped++;
      return imageUrl;
    }

    const result = await Promise.race([
      cloudinary.uploader.upload(imageUrl, {
        public_id: publicId,
        overwrite: false,
        resource_type: "image",
        transformation: [
          { quality: "auto:best" },
          { fetch_format: "auto" },
        ],
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("Upload timeout")), 60000)
      ),
    ]);

    uploaded++;
    return result.secure_url;
  } catch (error: any) {
    // If already exists, construct the URL
    if (error.message?.includes("already exists")) {
      skipped++;
      return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/${publicId}`;
    }
    failed++;
    console.log(`    ✗ Failed: ${error.message?.substring(0, 50)}`);
    return null;
  }
}

async function main() {
  console.log("==========================================");
  console.log("  Populate Product Gallery Images");
  console.log("==========================================");
  console.log(`Cloud: ${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}`);
  console.log(`WooCommerce: ${WOOCOMMERCE_URL}\n`);

  // Clear existing gallery images
  console.log("Clearing existing ProductImage records...");
  await prisma.productImage.deleteMany();

  // Fetch all products from WooCommerce
  console.log("\n=== Fetching Products from WooCommerce ===");
  let page = 1;
  let totalPages = 1;
  const wcProductsMap = new Map<string, any>();

  do {
    try {
      const result = await wcFetch("products", {
        per_page: "100",
        page: page.toString(),
        status: "publish",
      });

      for (const product of result.data) {
        wcProductsMap.set(product.slug, product);
      }

      totalPages = result.totalPages;
      console.log(`  Page ${page}/${totalPages} (${wcProductsMap.size} products)`);
      page++;
    } catch (error: any) {
      console.log(`  ⚠ Error fetching page ${page}: ${error.message}`);
      page++;
    }
  } while (page <= totalPages);

  // Get all products from our database
  const products = await prisma.product.findMany({
    select: { id: true, slug: true, title: true },
  });

  console.log(`\n=== Creating Gallery Images for ${products.length} Products ===\n`);

  let processed = 0;
  for (const product of products) {
    processed++;
    const wcProduct = wcProductsMap.get(product.slug);

    if (!wcProduct || !wcProduct.images?.length) {
      // No WooCommerce data, try to use existing variant image
      const defaultVariant = await prisma.productVariant.findFirst({
        where: { productId: product.id, isDefault: true },
        select: { image: true },
      });

      if (defaultVariant?.image) {
        await prisma.productImage.create({
          data: {
            productId: product.id,
            url: defaultVariant.image,
            alt: product.title,
            order: 0,
          },
        });
      }
      continue;
    }

    console.log(`[${processed}/${products.length}] ${product.title}`);

    // Process each image from WooCommerce
    for (let i = 0; i < wcProduct.images.length; i++) {
      const wcImage = wcProduct.images[i];
      const publicId = generatePublicId(wcImage.src, product.slug, i);

      const cloudinaryUrl = await uploadToCloudinary(wcImage.src, publicId);

      if (cloudinaryUrl) {
        await prisma.productImage.create({
          data: {
            productId: product.id,
            url: cloudinaryUrl,
            alt: wcImage.alt || `${product.title} - Image ${i + 1}`,
            order: i, // 0 = front, 1 = back, etc.
          },
        });
        console.log(`    ✓ Image ${i + 1}/${wcProduct.images.length} (order: ${i})`);
      }
    }

    // Brief pause to avoid rate limiting
    await new Promise((r) => setTimeout(r, 50));
  }

  // Update ProductVariant to remove image references (sizes don't need images)
  console.log("\n=== Cleaning up ProductVariant images ===");
  await prisma.productVariant.updateMany({
    data: { image: null },
  });

  console.log("\n==========================================");
  console.log("  Complete!");
  console.log("==========================================");
  console.log(`Products processed: ${processed}`);
  console.log(`Images uploaded: ${uploaded}`);
  console.log(`Images skipped: ${skipped}`);
  console.log(`Images failed: ${failed}`);

  // Verify
  const totalImages = await prisma.productImage.count();
  console.log(`\nTotal gallery images in database: ${totalImages}`);

  await prisma.$disconnect();
}

main().catch(console.error);
