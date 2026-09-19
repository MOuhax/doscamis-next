import { prisma } from "@/lib/prismaDB";

const AIRTABLE_API_URL = "https://api.airtable.com/v0";
const SYNC_LEASE_MS = 10 * 60_000;

type AirtableConfig = {
  token: string;
  baseId: string;
  table: string;
};

type AirtableErrorBody = {
  error?: string | { type?: string; message?: string };
};

function config(): AirtableConfig | null {
  const token = process.env.AIRTABLE_TOKEN?.trim();
  const baseId = process.env.AIRTABLE_BASE_ID?.trim();
  const table = process.env.AIRTABLE_TABLE?.trim();
  if (!token || !baseId || !table) return null;

  return {
    token,
    baseId,
    table,
  };
}

function errorMessage(body: AirtableErrorBody, status: number) {
  if (typeof body.error === "string") return body.error;
  if (body.error?.message) return body.error.message;
  if (body.error?.type) return body.error.type;
  return `Airtable request failed with status ${status}`;
}

async function postRecords(
  settings: AirtableConfig,
  records: Array<{ fields: Record<string, unknown> }>,
) {
  const url = `${AIRTABLE_API_URL}/${encodeURIComponent(settings.baseId)}/${encodeURIComponent(settings.table)}`;

  for (let start = 0; start < records.length; start += 10) {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${settings.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        records: records.slice(start, start + 10),
        typecast: true,
      }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({})) as AirtableErrorBody;
      throw new Error(errorMessage(body, response.status));
    }
  }
}

/**
 * Sends one Airtable record per order item when an order reaches PROCESSING.
 * A database lease prevents concurrent workers and successful orders are
 * marked locally so repeated Shopify webhooks do not create duplicate rows.
 */
export async function syncProcessingOrderToAirtable(orderId: string) {
  const settings = config();
  if (!settings) {
    console.warn("Airtable order sync skipped because AIRTABLE_TOKEN, AIRTABLE_BASE_ID, or AIRTABLE_TABLE is missing");
    return { synced: false, reason: "not-configured" as const };
  }

  const now = new Date();
  const staleLease = new Date(now.getTime() - SYNC_LEASE_MS);
  const claimed = await prisma.order.updateMany({
    where: {
      id: orderId,
      status: "PROCESSING",
      airtableSyncedAt: null,
      OR: [
        { airtableSyncStartedAt: null },
        { airtableSyncStartedAt: { lt: staleLease } },
      ],
    },
    data: { airtableSyncStartedAt: now, airtableSyncError: null },
  });

  if (claimed.count !== 1) return { synced: false, reason: "not-eligible" as const };

  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order || order.status !== "PROCESSING") {
      throw new Error("Order is no longer available for Airtable sync");
    }

    const customerName = `${order.firstName} ${order.lastName}`.trim();
    const address = [
      order.address,
      order.apartment,
      `${order.postcode} ${order.city}`.trim(),
      order.country,
    ].filter(Boolean).join("\n");

    const records = order.items.map((item) => ({
      fields: {
        "Order ID": order.orderNumber,
        Product: item.name,
        Image: item.image ? [{ url: item.image }] : [],
        Quantity: item.quantity,
        "Customer Name": customerName,
        "Phone Number": order.phone,
        Address: address,
        Status: "Processing",
        Size: item.size || "",
        Name: item.customName || "",
        Number: item.customNumber || "",
      },
    }));

    if (records.length === 0) throw new Error("Order has no line items to sync");
    await postRecords(settings, records);

    await prisma.order.updateMany({
      where: { id: orderId, airtableSyncStartedAt: now },
      data: { airtableSyncedAt: new Date(), airtableSyncStartedAt: null, airtableSyncError: null },
    });
    return { synced: true } as const;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Airtable sync error";
    await prisma.order.updateMany({
      where: { id: orderId, airtableSyncStartedAt: now },
      data: { airtableSyncStartedAt: null, airtableSyncError: message.slice(0, 2000) },
    });
    console.error("Airtable order sync failed", { orderId, error });
    return { synced: false, reason: "failed" as const };
  }
}
