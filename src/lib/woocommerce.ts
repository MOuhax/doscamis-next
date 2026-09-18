// WooCommerce API client for fetching sales data

interface WooCommerceProduct {
  id: number;
  name: string;
  slug: string;
  total_sales: number;
}

interface WooCommerceConfig {
  url: string;
  consumerKey: string;
  consumerSecret: string;
}

function getConfig(): WooCommerceConfig {
  const url = process.env.WOOCOMMERCE_URL;
  const consumerKey = process.env.WOOCOMMERCE_CONSUMER_KEY;
  const consumerSecret = process.env.WOOCOMMERCE_CONSUMER_SECRET;

  if (!url || !consumerKey || !consumerSecret) {
    throw new Error("WooCommerce credentials not configured");
  }

  return { url, consumerKey, consumerSecret };
}

function getAuthHeader(config: WooCommerceConfig): string {
  const credentials = Buffer.from(
    `${config.consumerKey}:${config.consumerSecret}`
  ).toString("base64");
  return `Basic ${credentials}`;
}

/**
 * Fetch top selling products from WooCommerce ordered by total_sales
 */
export async function getWooCommerceBestSellers(
  limit: number = 20
): Promise<WooCommerceProduct[]> {
  const config = getConfig();
  const endpoint = `${config.url}/wp-json/wc/v3/products?per_page=${limit}&orderby=popularity`;

  const response = await fetch(endpoint, {
    headers: {
      Authorization: getAuthHeader(config),
    },
    next: {
      revalidate: 3600, // Cache for 1 hour
    },
  });

  if (!response.ok) {
    throw new Error(`WooCommerce API error: ${response.status}`);
  }

  const products: WooCommerceProduct[] = await response.json();
  return products;
}

/**
 * Get a map of product slugs to their total sales count
 */
export async function getWooCommerceSalesMap(): Promise<Map<string, number>> {
  const products = await getWooCommerceBestSellers(100);
  const salesMap = new Map<string, number>();

  for (const product of products) {
    salesMap.set(product.slug, product.total_sales);
  }

  return salesMap;
}

/**
 * Get best seller slugs in order of sales
 */
export async function getBestSellerSlugs(limit: number = 20): Promise<string[]> {
  const products = await getWooCommerceBestSellers(limit);
  return products.map((p) => p.slug);
}
