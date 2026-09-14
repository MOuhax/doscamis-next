import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";
import * as dotenv from "dotenv";
import * as crypto from "crypto";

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

// Track progress
let fixed = 0;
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

// Generate unique public_id from URL
function generatePublicId(imageUrl: string, productSlug: string, index: number): string {
  const urlHash = crypto.createHash("md5").update(imageUrl).digest("hex").substring(0, 8);
  const cleanSlug = productSlug.replace(/[^a-z0-9-]/gi, "-").substring(0, 50);
  return `2tskits/products/${cleanSlug}-${index}-${urlHash}`;
}

// Upload image with unique ID and timeout
async function uploadWithUniqueId(
  imageUrl: string,
  publicId: string
): Promise<string | null> {
  try {
    const result = await Promise.race([
      cloudinary.uploader.upload(imageUrl, {
        public_id: publicId,
        overwrite: true,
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

    fixed++;
    return result.secure_url;
  } catch (error: any) {
    failed++;
    console.log(`    ✗ Upload failed: ${error.message?.substring(0, 50)}`);
    return null;
  }
}

async function fixProductImages() {
  console.log("\n=== Fetching Products from WooCommerce ===");

  // Fetch all products from WooCommerce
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
      console.log(`  Fetched page ${page}/${totalPages} (${wcProductsMap.size} products)`);
      page++;
    } catch (error: any) {
      console.log(`  ⚠ Error fetching page ${page}: ${error.message}`);
      page++;
    }
  } while (page <= totalPages);

  // Get duplicate image URLs
  const duplicateImages = await prisma.$queryRaw<{ image: string; cnt: bigint }[]>`
    SELECT image, COUNT(*) as cnt
    FROM "ProductVariant"
    GROUP BY image
    HAVING COUNT(*) > 5
    ORDER BY cnt DESC
  `;

  const duplicateUrls = new Set(duplicateImages.map((d) => d.image));
  console.log(`\nFound ${duplicateUrls.size} duplicate image URLs`);

  // Get products with duplicate images
  const productsToFix = await prisma.product.findMany({
    include: {
      productVariants: {
        where: {
          image: { in: Array.from(duplicateUrls) },
        },
      },
    },
  });

  console.log(`Found ${productsToFix.length} products with duplicate images\n`);

  // Process each product
  let processed = 0;
  for (const product of productsToFix) {
    processed++;
    const wcProduct = wcProductsMap.get(product.slug);

    if (!wcProduct) {
      console.log(`[${processed}/${productsToFix.length}] ⚠ No WC data: ${product.slug}`);
      continue;
    }

    console.log(`[${processed}/${productsToFix.length}] Processing: ${product.title}`);

    const wcImages: string[] = wcProduct.images?.map((img: any) => img.src) || [];

    if (wcImages.length === 0) {
      console.log(`    No images in WooCommerce`);
      continue;
    }

    // Fix each variant
    for (let i = 0; i < product.productVariants.length; i++) {
      const variant = product.productVariants[i];
      const originalImageUrl = wcImages[Math.min(i, wcImages.length - 1)];

      if (!originalImageUrl) continue;

      const publicId = generatePublicId(originalImageUrl, product.slug, i);
      const newUrl = await uploadWithUniqueId(originalImageUrl, publicId);

      if (newUrl) {
        await prisma.productVariant.update({
          where: { id: variant.id },
          data: { image: newUrl },
        });
        console.log(`    ✓ Fixed variant ${i + 1}/${product.productVariants.length}`);
      }
    }

    // Brief pause to avoid rate limiting
    await new Promise((r) => setTimeout(r, 100));
  }
}

async function main() {
  console.log("==========================================");
  console.log("  Fix Cloudinary Duplicate Images");
  console.log("==========================================");
  console.log(`Cloud: ${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}`);
  console.log(`WooCommerce: ${WOOCOMMERCE_URL}`);

  if (!WOOCOMMERCE_URL || !CONSUMER_KEY || !CONSUMER_SECRET) {
    console.error("Missing WooCommerce credentials");
    process.exit(1);
  }

  try {
    await fixProductImages();

    console.log("\n==========================================");
    console.log("  Fix Complete!");
    console.log("==========================================");
    console.log(`Fixed:   ${fixed}`);
    console.log(`Skipped: ${skipped}`);
    console.log(`Failed:  ${failed}`);
  } catch (error) {
    console.error("Fix failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
