import { createHmac, timingSafeEqual } from "node:crypto";

const DEFAULT_PRICE_VARIANT_MAP: Record<string, string> = {
  "0.55": "47252443693309",
  "29.99": "46894955397373",
  "34.99": "46894961131773",
  "39.99": "46894955430141",
  "44.99": "47252443595005",
  "49.99": "71329527693565",
  "59.99": "47252443529469",
  "69.00": "47252443627773",
  "69.99": "46996713341181",
  "89.99": "47252443660541",
  "2.49": "71345279533309",
  "119.99": "47252443562237",
};

export const priceKey = (price: number) => price.toFixed(2);

export function getShopifyPriceVariantMap() {
  const configured = process.env.SHOPIFY_PRICE_VARIANT_MAP;
  if (!configured?.trim()) {
    return DEFAULT_PRICE_VARIANT_MAP;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(configured);
  } catch {
    throw new Error("SHOPIFY_PRICE_VARIANT_MAP must be valid JSON.");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("SHOPIFY_PRICE_VARIANT_MAP must be a JSON object.");
  }

  const result: Record<string, string> = {};
  for (const [rawPrice, rawVariantId] of Object.entries(parsed)) {
    const price = Number(rawPrice);
    const variantId = String(rawVariantId);
    if (!Number.isFinite(price) || !/^\d+$/.test(variantId)) {
      throw new Error("SHOPIFY_PRICE_VARIANT_MAP contains an invalid price or variant ID.");
    }
    result[priceKey(price)] = variantId;
  }
  if (Object.keys(result).length === 0) {
    throw new Error("SHOPIFY_PRICE_VARIANT_MAP is empty.");
  }
  return result;
}

export function getShopifyPatchVariantId() {
  const variantId = process.env.SHOPIFY_PATCH_VARIANT_ID?.trim()
    || getShopifyPriceVariantMap()[priceKey(2.49)]
    || DEFAULT_PRICE_VARIANT_MAP[priceKey(2.49)];
  if (!variantId || !/^\d+$/.test(variantId)) {
    throw new Error("SHOPIFY_PATCH_VARIANT_ID is not configured.");
  }
  return variantId;
}

export function getShopifyStoreUrl() {
  const rawUrl = process.env.SHOPIFY_STORE_URL?.trim();
  if (!rawUrl) throw new Error("SHOPIFY_STORE_URL is not configured.");

  const url = new URL(rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`);
  if (url.protocol !== "https:") throw new Error("SHOPIFY_STORE_URL must use HTTPS.");
  return url.origin;
}

type ShopifyCartLine = { variantId: string; quantity: number };

export function buildShopifyCheckoutUrl({
  email,
  orderId,
  lines,
  attributes = {},
  english = false,
}: {
  email: string;
  orderId: string;
  lines: ShopifyCartLine[];
  attributes?: Record<string, string>;
  english?: boolean;
}) {
  const merged = new Map<string, number>();
  for (const line of lines) {
    merged.set(line.variantId, (merged.get(line.variantId) ?? 0) + line.quantity);
  }

  const cart = [...merged.entries()]
    .map(([variantId, quantity]) => `${variantId}:${quantity}`)
    .join(",");
  const params = new URLSearchParams();
  params.set("checkout[email]", email);
  params.set("checkout[attributes][woo_order_id]", orderId);
  for (const [name, value] of Object.entries(attributes)) {
    if (name.trim() && value.trim()) {
      params.set(`checkout[attributes][${name.trim().slice(0, 80)}]`, value.trim().slice(0, 255));
    }
  }
  params.set("ref", "2tskits-next");
  // Shopify serves its checkout in English under the store's /en locale prefix.
  return `${getShopifyStoreUrl()}${english ? "/en" : ""}/cart/${cart}?${params.toString()}`;
}

export function verifyShopifyWebhook(rawBody: string, providedHmac: string | null) {
  if (!providedHmac) return false;
  const secrets = [
    process.env.SHOPIFY_WEBHOOK_SECRET,
    process.env.SHOPIFY_WEBHOOK_SECRET_ALTERNATE,
  ].filter((secret): secret is string => Boolean(secret));

  return secrets.some((secret) => {
    const computed = createHmac("sha256", secret).update(rawBody).digest("base64");
    const provided = Buffer.from(providedHmac, "utf8");
    const expected = Buffer.from(computed, "utf8");
    return provided.length === expected.length && timingSafeEqual(provided, expected);
  });
}

export function envFlag(name: string, defaultValue: boolean) {
  const value = process.env[name]?.trim().toLowerCase();
  if (value === undefined || value === "") return defaultValue;
  return !["0", "false", "no", "off"].includes(value);
}
