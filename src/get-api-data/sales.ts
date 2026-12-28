import { unstable_cache } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prismaDB";
import { getAdminEmails } from "@/lib/admin";
import { buildDemand, type Sale } from "@/lib/merchandising";

// Only aggregate paid units. Multiple local records can refer to the same Shopify sale.
// Join the current product when possible so renaming a slug doesn't discard its sales.
const recentSales = unstable_cache(async () => {
  const admins = getAdminEmails();
  return prisma.$queryRaw<Sale[]>`
    WITH paid AS (
      SELECT DISTINCT ON ("shopifyOrderId") id, "paidAt"
      FROM "Order"
      WHERE "shopifyOrderId" IS NOT NULL AND "paymentMethod" = 'SHOPIFY'
        AND "shopifyFinancialStatus" = 'paid' AND status <> 'CANCELLED'
        AND "paidAt" >= NOW() - INTERVAL '90 days'
        AND "shopifyPayload"->>'test' = 'false'
        AND "shopifyPayload"->>'cancelled_at' IS NULL
        AND ("shopifyPayload"->>'total_price')::numeric > 0
        ${admins.length ? Prisma.sql`AND LOWER(email) NOT IN (${Prisma.join(admins)})` : Prisma.empty}
      ORDER BY "shopifyOrderId", "paidAt", id
    )
    SELECT COALESCE(p.slug, i.slug) AS slug,
           COALESCE(p.title, split_part(i.name, ' — ', 1)) AS title,
           SUM(i.quantity)::int AS units,
           COALESCE(SUM(i.quantity) FILTER (WHERE o."paidAt" >= NOW() - INTERVAL '28 days'), 0)::int AS recent
    FROM paid o JOIN "OrderItem" i ON i."orderId" = o.id
    LEFT JOIN "Product" p ON p.id = i."productId"
    WHERE i.quantity > 0
    GROUP BY 1, 2
  `;
}, ["paid-shirt-sales-v1"], { revalidate: 900, tags: ["products"] });

export async function getDemand() {
  try {
    return buildDemand(await recentSales());
  } catch {
    // A reporting failure should never take the storefront offline.
    console.warn("Recent sales unavailable. Using WooCommerce demand for product ordering.");
    return buildDemand([]);
  }
}
