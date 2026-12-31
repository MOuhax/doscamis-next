import { after, NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { syncProcessingOrderToAirtable } from "@/lib/airtable";
import { canSendPurchase, withLocalReceipt } from "@/lib/checkoutConsent.server";
import { SITE_URL } from "@/lib/constants";
import { buildHashedUserData, META_CHECKOUT_ATTRIBUTES, sendMetaServerEvents } from "@/lib/meta-capi";
import { prisma } from "@/lib/prismaDB";
import { envFlag, verifyShopifyWebhook } from "@/lib/shopify";
import { sendShopifyPaidEmails } from "@/lib/shopifyEmail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ShopifyAddress = {
  first_name?: string | null;
  last_name?: string | null;
  company?: string | null;
  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  zip?: string | null;
  phone?: string | null;
  country?: string | null;
  country_code?: string | null;
  province?: string | null;
  province_code?: string | null;
};

type ShopifyOrder = {
  id?: number | string;
  name?: string;
  order_number?: number | string;
  confirmation_number?: string;
  email?: string | null;
  contact_email?: string | null;
  customer?: { email?: string | null } | null;
  financial_status?: string | null;
  fulfillment_status?: string | null;
  total_price?: string;
  current_total_price?: string;
  currency?: string;
  processed_at?: string;
  order_status_url?: string;
  cart_token?: string;
  checkout_token?: string;
  token?: string;
  browser_ip?: string | null;
  client_details?: { browser_ip?: string | null; user_agent?: string | null } | null;
  billing_address?: ShopifyAddress | null;
  shipping_address?: ShopifyAddress | null;
  payment_gateway_names?: string[];
  note_attributes?: Array<{ name?: string; value?: string | number }>;
};

const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
const amountMatches = (a: number, b: number, tolerance: number) => Math.abs(Number(a.toFixed(2)) - Number(b.toFixed(2))) <= tolerance;

function getLocalOrderId(order: ShopifyOrder) {
  const attribute = order.note_attributes?.find(({ name }) =>
    name?.trim().toLowerCase() === "woo_order_id" || name?.trim().toLowerCase() === "checkout_attempt_id"
  );
  return attribute?.value ? String(attribute.value).trim() : null;
}

function orderEmail(order: ShopifyOrder) {
  return clean(order.email, 254) || clean(order.customer?.email, 254) || clean(order.contact_email, 254);
}

function orderIp(order: ShopifyOrder) {
  return clean(order.client_details?.browser_ip, 80) || clean(order.browser_ip, 80);
}

function addressData(order: ShopifyOrder, email: string) {
  const billing = order.billing_address ?? {};
  const shipping = order.shipping_address ?? {};
  const delivery = Object.keys(shipping).length ? shipping : billing;
  return {
    email: email.toLowerCase(),
    firstName: clean(billing.first_name || delivery.first_name, 80),
    lastName: clean(billing.last_name || delivery.last_name, 80),
    phone: clean(billing.phone || delivery.phone, 40),
    address: clean(delivery.address1, 200),
    apartment: clean(delivery.address2, 100) || null,
    city: clean(delivery.city, 100),
    country: clean(delivery.country_code || delivery.country, 100),
    postcode: clean(delivery.zip, 30),
  };
}

function noteAttribute(order: ShopifyOrder, key: string) {
  const attribute = order.note_attributes?.find(({ name }) => name?.trim() === key);
  return attribute?.value ? String(attribute.value).trim() : undefined;
}

type PaidOrder = Prisma.OrderGetPayload<{ include: { items: true } }>;

// Server-side Purchase for Meta. Event ID matches the Shopify custom pixel
// (purchase_<woo_order_id>) so Meta counts browser + server as one sale.
async function sendMetaPurchase(order: PaidOrder, payload: ShopifyOrder) {
  if (!envFlag("META_CAPI_PURCHASE_ENABLED", true)
    || !canSendPurchase(order.shopifyPayload)
    || getLocalOrderId(payload) !== order.id) return;
  try {
    const nowSeconds = Math.floor(Date.now() / 1000);
    const paidSeconds = order.paidAt ? Math.floor(order.paidAt.getTime() / 1000) : nowSeconds;
    const userAgent = clean(payload.client_details?.user_agent, 500)
      || noteAttribute(payload, META_CHECKOUT_ATTRIBUTES.userAgent);
    await sendMetaServerEvents([{
      event_name: "Purchase",
      event_time: Math.min(paidSeconds, nowSeconds),
      event_id: `purchase_${order.id}`,
      event_source_url: SITE_URL + "/checkout",
      action_source: "website",
      user_data: {
        ...buildHashedUserData({
          email: order.email,
          phone: order.phone,
          firstName: order.firstName,
          lastName: order.lastName,
          city: order.city,
          postcode: order.postcode,
          country: order.country,
          externalId: noteAttribute(payload, META_CHECKOUT_ATTRIBUTES.externalId),
        }),
        client_ip_address: orderIp(payload) || order.customerIp || undefined,
        client_user_agent: userAgent || undefined,
        fbc: noteAttribute(payload, META_CHECKOUT_ATTRIBUTES.fbc),
        fbp: noteAttribute(payload, META_CHECKOUT_ATTRIBUTES.fbp),
      },
      custom_data: {
        currency: order.currency,
        value: Number(order.total),
        content_type: "product",
        content_ids: order.items.map((item) => item.productId),
        contents: order.items.map((item) => ({
          id: item.productId,
          quantity: item.quantity,
          item_price: Number(item.unitPrice),
        })),
        num_items: order.items.reduce((sum, item) => sum + item.quantity, 0),
        order_id: order.id,
      },
    }]);
  } catch (error) {
    console.error("[Meta CAPI] Purchase failed", order.id, error);
  }
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  if (!verifyShopifyWebhook(rawBody, request.headers.get("x-shopify-hmac-sha256"))) {
    return NextResponse.json({ error: "Invalid Shopify signature." }, { status: 401 });
  }

  let payload: ShopifyOrder;
  try {
    payload = JSON.parse(rawBody) as ShopifyOrder;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const topic = request.headers.get("x-shopify-topic")?.toLowerCase() ?? "";
  const email = orderEmail(payload).toLowerCase();
  const ip = orderIp(payload);
  if (!email && !ip) return NextResponse.json({ error: "Missing email/IP." }, { status: 422 });

  const incomingShopifyOrderId = payload.id === undefined ? null : String(payload.id);
  // Self-heal: a known Shopify order that is still PENDING (e.g. previously
  // skipped on total-mismatch) must be re-evaluated, not ignored as duplicate.
  let knownPendingId: string | null = null;
  if (incomingShopifyOrderId) {
    const alreadyProcessed = await prisma.order.findFirst({
      where: { paymentMethod: "SHOPIFY", shopifyOrderId: incomingShopifyOrderId },
      select: { id: true, status: true, airtableSyncedAt: true },
    });
    if (alreadyProcessed && alreadyProcessed.status !== "PENDING") {
      if (alreadyProcessed.status === "PROCESSING" && !alreadyProcessed.airtableSyncedAt) {
        after(() => syncProcessingOrderToAirtable(alreadyProcessed.id));
      }
      return NextResponse.json({ ok: true, orderId: alreadyProcessed.id, status: alreadyProcessed.status, duplicate: true });
    }
    if (alreadyProcessed) knownPendingId = alreadyProcessed.id;
  }

  const localOrderId = getLocalOrderId(payload);
  const shopifyTotal = Number(payload.total_price ?? payload.current_total_price);
  const tolerance = Math.max(0, Number(process.env.SHOPIFY_TOTAL_TOLERANCE || 0.01));
  const windowMinutes = Math.max(5, Number(process.env.SHOPIFY_MATCH_WINDOW_MINUTES || 60));
  const cutoff = new Date(Date.now() - windowMinutes * 60_000);

  let order = localOrderId ? await prisma.order.findUnique({ where: { id: localOrderId }, include: { items: true } }) : null;
  if (order?.paymentMethod === "SHOPIFY" && order.status !== "PENDING") {
    return NextResponse.json({ ok: true, orderId: order.id, status: order.status, duplicate: true });
  }
  if (order?.paymentMethod !== "SHOPIFY" || (order && order.createdAt < cutoff)) order = null;

  if (!order) {
    const candidates = await prisma.order.findMany({
      where: {
        paymentMethod: "SHOPIFY",
        status: "PENDING",
        createdAt: { gte: cutoff },
        OR: [
          ...(email ? [{ email }] : []),
          ...(ip ? [{ customerIp: ip }] : []),
        ],
      },
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
    order = candidates.sort((a, b) => {
      const score = (candidate: typeof a) =>
        (Number.isFinite(shopifyTotal) && amountMatches(Number(candidate.total), shopifyTotal, tolerance) ? 2 : 0) +
        (ip && candidate.customerIp === ip ? 1 : 0);
      return score(b) - score(a);
    })[0] ?? null;
  }

  if (!order && knownPendingId) {
    order = await prisma.order.findUnique({ where: { id: knownPendingId }, include: { items: true } });
    if (order?.paymentMethod !== "SHOPIFY" || order?.status !== "PENDING") order = null;
  }

  if (!order) return NextResponse.json({ error: "No matching pending order." }, { status: 404 });

  const totalMatched = Number.isFinite(shopifyTotal) && amountMatches(Number(order.total), shopifyTotal, tolerance);
  const shouldMarkPaid = topic === "orders/paid" ||
    (topic === "orders/create" && ["paid", "authorized"].includes(payload.financial_status ?? ""));
  const emailMatched = Boolean(email) && order.email.toLowerCase() === email;
  // Total-match is recorded for observability but NOT required by default:
  // Shopify often reports shipping/taxes/discounts differently (or 0.00 on
  // some topics), while the HMAC signature + order-ID/email match already
  // proves authenticity. Set SHOPIFY_REQUIRE_TOTAL_MATCH=true to enforce it.
  const passesChecks = (!envFlag("SHOPIFY_REQUIRE_TOTAL_MATCH", false) || totalMatched) &&
    (!envFlag("SHOPIFY_REQUIRE_EMAIL_MATCH", true) || emailMatched);

  const shopifyOrderId = incomingShopifyOrderId;
  const paidAt = payload.processed_at && !Number.isNaN(Date.parse(payload.processed_at)) ? new Date(payload.processed_at) : new Date();
  const syncedAddress = addressData(payload, email || order.email);
  const metadata: Prisma.OrderUpdateInput = {
    ...syncedAddress,
    shopifyOrderId,
    shopifyOrderName: clean(payload.name, 100) || null,
    shopifyConfirmationNumber: clean(payload.confirmation_number, 100) || null,
    shopifyOrderStatusUrl: clean(payload.order_status_url, 2000) || null,
    shopifyFinancialStatus: clean(payload.financial_status, 50) || null,
    shopifyFulfillmentStatus: clean(payload.fulfillment_status, 50) || null,
    shopifyCartToken: clean(payload.cart_token, 255) || null,
    shopifyCheckoutToken: clean(payload.checkout_token, 255) || null,
    shopifyOrderToken: clean(payload.token, 255) || null,
    shopifyPaymentGateways: payload.payment_gateway_names?.map((name) => clean(name, 80)).filter(Boolean).join(", ") || null,
    shopifyPayload: withLocalReceipt(payload, order.shopifyPayload) as Prisma.InputJsonValue,
    totalMatched,
  };

  if (!shouldMarkPaid || !passesChecks) {
    await prisma.order.update({ where: { id: order.id }, data: metadata });
    return NextResponse.json({
      ok: true,
      orderId: order.id,
      status: order.status,
      markedPaid: false,
      reason: !shouldMarkPaid ? "not-paid" : !emailMatched ? "email-mismatch" : "total-mismatch",
    });
  }

  // Shopify sends orders/create and orders/paid almost together. Only the
  // webhook that flips PENDING -> PROCESSING sends emails/Airtable/Meta.
  const claimed = await prisma.order.updateMany({
    where: { id: order.id, status: "PENDING" },
    data: { ...metadata, status: "PROCESSING", paidAt },
  });
  if (claimed.count === 0) {
    return NextResponse.json({ ok: true, orderId: order.id, status: "PROCESSING", duplicate: true });
  }
  const updated = await prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    include: { items: true },
  });
  after(async () => {
    await Promise.allSettled([
      sendShopifyPaidEmails({
        email: updated.email,
        currency: updated.currency,
        total: updated.total,
        cart: updated.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          size: item.size,
          color: item.color,
          customName: item.customName,
          customNumber: item.customNumber,
          image: item.image,
          slug: item.slug,
        })),
        shopifyCheckoutUrl: updated.shopifyCheckoutUrl ?? "",
        shopifyOrderName: updated.shopifyOrderName,
        shopifyOrderStatusUrl: updated.shopifyOrderStatusUrl,
      }),
      syncProcessingOrderToAirtable(updated.id),
      sendMetaPurchase(updated, payload),
    ]);
  });

  return NextResponse.json({ ok: true, orderId: updated.id, status: updated.status, markedPaid: true });
}
