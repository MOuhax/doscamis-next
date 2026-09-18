/**
 * Sync Best Sellers from WooCommerce
 *
 * This script fetches best seller data from WooCommerce and outputs
 * the priority slugs to update in product.ts
 *
 * Run: npx tsx scripts/sync-best-sellers.ts
 *
 * After running, copy the output to COLLECTION_PRIORITY_SLUGS in
 * src/get-api-data/product.ts
 */

import 'dotenv/config';

interface WooCommerceProduct {
  id: number;
  name: string;
  slug: string;
  total_sales: number;
  categories: { id: number; name: string; slug: string }[];
}

interface WooCommerceCategory {
  id: number;
  name: string;
  slug: string;
  count: number;
}

const config = {
  url: process.env.WOOCOMMERCE_URL!,
  consumerKey: process.env.WOOCOMMERCE_CONSUMER_KEY!,
  consumerSecret: process.env.WOOCOMMERCE_CONSUMER_SECRET!,
};

function getAuthHeader(): string {
  const credentials = Buffer.from(
    `${config.consumerKey}:${config.consumerSecret}`
  ).toString("base64");
  return `Basic ${credentials}`;
}

async function fetchCategories(): Promise<WooCommerceCategory[]> {
  const response = await fetch(
    `${config.url}/wp-json/wc/v3/products/categories?per_page=100`,
    { headers: { Authorization: getAuthHeader() } }
  );
  return response.json();
}

async function fetchBestSellersByCategory(
  categoryId: number,
  limit: number = 10
): Promise<WooCommerceProduct[]> {
  const response = await fetch(
    `${config.url}/wp-json/wc/v3/products?per_page=${limit}&orderby=popularity&category=${categoryId}`,
    { headers: { Authorization: getAuthHeader() } }
  );
  return response.json();
}

async function fetchOverallBestSellers(limit: number = 20): Promise<WooCommerceProduct[]> {
  const response = await fetch(
    `${config.url}/wp-json/wc/v3/products?per_page=${limit}&orderby=popularity`,
    { headers: { Authorization: getAuthHeader() } }
  );
  return response.json();
}

async function main() {
  console.log("🔄 Fetching best seller data from WooCommerce...\n");

  // Fetch categories
  const categories = await fetchCategories();

  // Categories we care about (matching homepage collections)
  const targetCategories = [
    "SERIE A",
    "PREMIER LEAGUE",
    "LA LIGA",
    "RETRO",
    "NAZIONALI",
    "COMPLETINI BAMBINO",
    "COMPLETI CORTI",
    "SET TRAINING KIT",
    "SPECIAL EDITION",
  ];

  console.log("=" .repeat(60));
  console.log("OVERALL BEST SELLERS (for BEST_SELLER_PRIORITY_SLUGS)");
  console.log("=" .repeat(60));

  const overallBestSellers = await fetchOverallBestSellers(15);
  console.log("\nconst BEST_SELLER_PRIORITY_SLUGS = [");
  overallBestSellers.forEach((p, i) => {
    console.log(`  "${p.slug}", // ${i + 1}. ${p.name} - ${p.total_sales} sales`);
  });
  console.log("];\n");

  console.log("=" .repeat(60));
  console.log("COLLECTION PRIORITY SLUGS (for COLLECTION_PRIORITY_SLUGS)");
  console.log("=" .repeat(60));

  console.log("\nconst COLLECTION_PRIORITY_SLUGS: Record<string, string[]> = {");

  for (const categoryName of targetCategories) {
    const category = categories.find(
      (c) => c.name.toUpperCase() === categoryName.toUpperCase()
    );

    if (!category) {
      console.log(`  // "${categoryName}": [], // Category not found in WooCommerce`);
      continue;
    }

    const products = await fetchBestSellersByCategory(category.id, 10);

    if (products.length === 0) {
      console.log(`  // "${categoryName}": [], // No products found`);
      continue;
    }

    // Map to homepage collection title
    let collectionTitle = categoryName;
    if (categoryName === "LA LIGA") collectionTitle = "MAGLIE LA LIGA";
    if (categoryName === "COMPLETI CORTI") collectionTitle = "COMPLETI UOMO";
    if (categoryName === "COMPLETINI BAMBINO") collectionTitle = "COMPLETI BAMBINO";

    console.log(`  "${collectionTitle}": [`);
    products.forEach((p, i) => {
      console.log(`    "${p.slug}", // ${i + 1}. ${p.name} - ${p.total_sales} sales`);
    });
    console.log(`  ],`);
  }

  console.log("};\n");

  console.log("=" .repeat(60));
  console.log("✅ Done! Copy the above code to src/get-api-data/product.ts");
  console.log("=" .repeat(60));
}

main().catch(console.error);
