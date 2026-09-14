import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config();

const WOOCOMMERCE_URL = process.env.WOOCOMMERCE_URL;
const CONSUMER_KEY = process.env.WOOCOMMERCE_CONSUMER_KEY;
const CONSUMER_SECRET = process.env.WOOCOMMERCE_CONSUMER_SECRET;

if (!WOOCOMMERCE_URL || !CONSUMER_KEY || !CONSUMER_SECRET) {
  console.error("Missing WooCommerce credentials in .env");
  process.exit(1);
}

// Initialize Prisma
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

// WooCommerce API helper
async function wcFetch(endpoint: string, params: Record<string, string> = {}) {
  const url = new URL(`${WOOCOMMERCE_URL}/wp-json/wc/v3/${endpoint}`);
  url.searchParams.set("consumer_key", CONSUMER_KEY!);
  url.searchParams.set("consumer_secret", CONSUMER_SECRET!);

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`WooCommerce API error: ${response.status} ${response.statusText}`);
  }

  const totalPages = response.headers.get("X-WP-TotalPages");
  const total = response.headers.get("X-WP-Total");
  const data = await response.json();

  return { data, totalPages: Number(totalPages), total: Number(total) };
}

// Fetch all pages of a resource
async function fetchAll(endpoint: string, perPage = 100) {
  const allItems: any[] = [];
  let page = 1;
  let totalPages = 1;

  console.log(`Fetching ${endpoint}...`);

  do {
    const result = await wcFetch(endpoint, {
      per_page: perPage.toString(),
      page: page.toString(),
    });

    allItems.push(...result.data);
    totalPages = result.totalPages;

    console.log(`  Page ${page}/${totalPages} (${allItems.length} items)`);
    page++;
  } while (page <= totalPages);

  return allItems;
}

// Create slug from string
function createSlug(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Import categories
async function importCategories() {
  console.log("\n=== Importing Categories ===");

  const wcCategories = await fetchAll("products/categories");
  let imported = 0;
  let skipped = 0;

  for (const cat of wcCategories) {
    try {
      // Skip uncategorized
      if (cat.slug === "uncategorized") continue;

      const existing = await prisma.category.findUnique({
        where: { slug: cat.slug },
      });

      if (existing) {
        skipped++;
        continue;
      }

      await prisma.category.create({
        data: {
          title: cat.name,
          slug: cat.slug,
          image: cat.image?.src || null,
          img: cat.image?.src || null,
          description: cat.description || null,
        },
      });

      imported++;
      console.log(`  ✓ ${cat.name}`);
    } catch (error: any) {
      console.error(`  ✗ Failed to import category "${cat.name}": ${error.message}`);
    }
  }

  console.log(`Categories: ${imported} imported, ${skipped} skipped`);
}

// Fetch product variations
async function fetchVariations(productId: number) {
  try {
    const { data } = await wcFetch(`products/${productId}/variations`, {
      per_page: "100",
    });
    return data;
  } catch {
    return [];
  }
}

// Import products
async function importProducts() {
  console.log("\n=== Importing Products ===");

  const wcProducts = await fetchAll("products");
  let imported = 0;
  let skipped = 0;
  let failed = 0;

  // Get all categories for mapping
  const categories = await prisma.category.findMany();
  const categoryMap = new Map(categories.map((c) => [c.slug, c.id]));

  for (const product of wcProducts) {
    try {
      // Skip drafts
      if (product.status !== "publish") {
        skipped++;
        continue;
      }

      // Check if already exists
      const existing = await prisma.product.findUnique({
        where: { slug: product.slug },
      });

      if (existing) {
        skipped++;
        continue;
      }

      // Get category ID
      const wcCategory = product.categories?.[0];
      const categoryId = wcCategory ? categoryMap.get(wcCategory.slug) : null;

      // Parse prices
      const regularPrice = parseFloat(product.regular_price) || parseFloat(product.price) || 0;
      const salePrice = parseFloat(product.sale_price) || null;

      // Get main image
      const mainImage = product.images?.[0]?.src || "";

      // Create product
      const createdProduct = await prisma.product.create({
        data: {
          title: product.name,
          slug: product.slug,
          shortDescription: stripHtml(product.short_description) || product.name,
          description: stripHtml(product.description) || null,
          body: product.description || null,
          price: regularPrice,
          discountedPrice: salePrice && salePrice < regularPrice ? salePrice : null,
          quantity: product.stock_quantity || (product.stock_status === "instock" ? 100 : 0),
          sku: product.sku || null,
          tags: product.tags?.map((t: any) => t.name) || [],
          offers: [],
          categoryId: categoryId || null,
        },
      });

      // Create default variant with main image
      if (mainImage) {
        await prisma.productVariant.create({
          data: {
            productId: createdProduct.id,
            image: mainImage,
            color: "Default",
            size: "Default",
            isDefault: true,
          },
        });
      }

      // Handle variable products - fetch variations
      if (product.type === "variable" && product.variations?.length > 0) {
        const variations = await fetchVariations(product.id);

        for (const variation of variations) {
          const varImage = variation.image?.src || mainImage;
          const attributes = variation.attributes || [];

          // Extract size and color from attributes
          let size = "Default";
          let color = "Default";

          for (const attr of attributes) {
            const attrName = attr.name?.toLowerCase() || "";
            if (attrName.includes("size") || attrName === "taglia") {
              size = attr.option || "Default";
            } else if (attrName.includes("color") || attrName.includes("colour")) {
              color = attr.option || "Default";
            }
          }

          // Check if this variant already exists
          const existingVariant = await prisma.productVariant.findFirst({
            where: {
              productId: createdProduct.id,
              size,
              color,
            },
          });

          if (!existingVariant && size !== "Default") {
            await prisma.productVariant.create({
              data: {
                productId: createdProduct.id,
                image: varImage,
                color,
                size,
                isDefault: false,
              },
            });
          }
        }
      }

      // Create additional images as variants
      if (product.images?.length > 1) {
        for (let i = 1; i < product.images.length; i++) {
          const img = product.images[i];
          await prisma.productVariant.create({
            data: {
              productId: createdProduct.id,
              image: img.src,
              color: `Image ${i + 1}`,
              size: "Default",
              isDefault: false,
            },
          });
        }
      }

      imported++;
      if (imported % 50 === 0) {
        console.log(`  Progress: ${imported} products imported...`);
      }
    } catch (error: any) {
      failed++;
      console.error(`  ✗ Failed "${product.name}": ${error.message}`);
    }
  }

  console.log(`\nProducts: ${imported} imported, ${skipped} skipped, ${failed} failed`);
}

// Strip HTML tags
function stripHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

// Main import function
async function main() {
  console.log("=================================");
  console.log("  WooCommerce to Prisma Import");
  console.log("=================================");
  console.log(`Store: ${WOOCOMMERCE_URL}`);
  console.log("");

  try {
    // Import categories first
    await importCategories();

    // Then import products
    await importProducts();

    console.log("\n=================================");
    console.log("  Import Complete!");
    console.log("=================================");
  } catch (error) {
    console.error("Import failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
