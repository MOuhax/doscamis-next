import { randomUUID } from "node:crypto";
import { PaymentMethod, Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getPromotionDiscount, getShippingTotal } from "@/lib/commerce";
import { checkoutHasConsent, purchaseReceipt } from "@/lib/checkoutConsent.server";
import { parseAttribution } from "@/lib/attribution-server";
import { META_CHECKOUT_ATTRIBUTES } from "@/lib/meta-capi";
import { prisma } from "@/lib/prismaDB";
import { getPatchBySlug, MAX_PATCHES_PER_ITEM, PATCH_PRICE } from "@/lib/patches";
import { buildShopifyCheckoutUrl, getShopifyPatchVariantId, getShopifyPriceVariantMap, priceKey } from "@/lib/shopify";

export const runtime = "nodejs";

type IncomingItem = {
  id?: unknown;
  productId?: unknown;
  slug?: unknown;
  quantity?: unknown;
  size?: unknown;
  color?: unknown;
  attribute?: { name?: unknown; number?: unknown };
  patches?: unknown;
};

const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
const money = (value: number) => new Prisma.Decimal(value.toFixed(2));
class StockError extends Error {}

// Shown to the shopper, so they follow the language of the checkout page.
const errors = {
  es: {
    session: "La sesión de pago no es válida. Actualiza la página y vuelve a intentarlo.",
    email: "Introduce un correo electrónico válido.",
    items: "La cesta está vacía o contiene demasiados artículos.",
    used: "Esta sesión de pago ya se ha utilizado.",
    invalidItems: "Hay artículos no válidos en la cesta.",
    invalidPatches: "Alguno de los parches seleccionados no es válido.",
    unavailable: "Uno de los productos de tu cesta ya no está disponible.",
    stock: (name: string) => `No hay suficientes unidades de ${name} para este pedido.`,
    failed: "No hemos podido iniciar el pago en Shopify. Vuelve a intentarlo.",
  },
  en: {
    session: "This checkout session is invalid. Please refresh and try again.",
    email: "Please enter a valid email address.",
    items: "Your cart is empty or contains too many items.",
    used: "This checkout session has already been used.",
    invalidItems: "One or more cart items are invalid.",
    invalidPatches: "One or more selected patches are invalid.",
    unavailable: "A product in your cart is no longer available.",
    stock: (name: string) => `${name} no longer has enough stock for this order.`,
    failed: "We could not start Shopify checkout. Please try again.",
  },
};

function requestIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("cf-connecting-ip") || request.headers.get("x-real-ip") || null;
}

// Hidden Meta IDs: the checkout runs on another domain, so these ride along
// to the orders webhook, which sends Purchase to Meta CAPI. Never blocks checkout.
function metaCheckoutAttributes(meta: unknown, request: NextRequest): Record<string, string> {
  const m = meta && typeof meta === "object" ? meta as Record<string, unknown> : {};
  const entries: [string, string][] = [
    [META_CHECKOUT_ATTRIBUTES.fbc, text(m.fbc, 255)],
    [META_CHECKOUT_ATTRIBUTES.fbp, text(m.fbp, 255)],
    [META_CHECKOUT_ATTRIBUTES.externalId, text(m.external_id, 100)],
    [META_CHECKOUT_ATTRIBUTES.userAgent, text(request.headers.get("user-agent"), 255)],
  ];
  return Object.fromEntries(entries.filter(([, value]) => value));
}

export async function POST(request: NextRequest) {
  let copy = errors.es;
  let english = false;
  try {
    const body = await request.json();
    english = body.locale === "en";
    if (english) copy = errors.en;
    const checkoutToken = text(body.checkoutToken, 64);
    const email = text(body.email, 254).toLowerCase();
    // Kept on our Order only; never sent to Shopify.
    const notes = text(body.notes, 255);
    const rawItems: IncomingItem[] = Array.isArray(body.items) ? body.items : [];

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(checkoutToken)) {
      return NextResponse.json({ error: copy.session }, { status: 400 });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: copy.email }, { status: 400 });
    }
    if (rawItems.length === 0 || rawItems.length > 50) {
      return NextResponse.json({ error: copy.items }, { status: 400 });
    }

    // Keep checkout independent from unrelated Order fields. Selecting the full
    // model makes this endpoint fail during a rolling deploy when a new nullable
    // column has not reached the database yet.
    const existing = await prisma.order.findUnique({
      where: { checkoutToken },
      select: {
        email: true,
        paymentMethod: true,
        shopifyCheckoutUrl: true,
        orderNumber: true,
      },
    });
    if (existing) {
      if (existing.email !== email || existing.paymentMethod !== PaymentMethod.SHOPIFY || !existing.shopifyCheckoutUrl) {
        return NextResponse.json({ error: copy.used }, { status: 409 });
      }
      return NextResponse.json({ orderNumber: existing.orderNumber, checkoutUrl: existing.shopifyCheckoutUrl });
    }

    const parsedItems = rawItems.map((item) => ({
      raw: item,
      cartItemId: text(item.id, 200),
      productId: text(item.productId, 64),
      slug: text(item.slug, 200),
      quantity: Number(item.quantity),
      patchSlugs: Array.isArray(item.patches)
        ? item.patches.map((patch) => text(
            patch && typeof patch === "object" && "slug" in patch
              ? (patch as { slug?: unknown }).slug
              : patch,
            100,
          ))
        : [],
    }));
    if (parsedItems.some((item) => !item.cartItemId || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20)) {
      return NextResponse.json({ error: copy.invalidItems }, { status: 400 });
    }
    const patchUpsellEnabled = process.env.NEXT_PUBLIC_PATCH_UPSELL_ENABLED !== "false";
    const invalidPatches = parsedItems.some((item) =>
      item.patchSlugs.length > MAX_PATCHES_PER_ITEM
      || new Set(item.patchSlugs).size !== item.patchSlugs.length
      || item.patchSlugs.some((slug) => !getPatchBySlug(slug))
      || (!patchUpsellEnabled && item.patchSlugs.length > 0)
    );
    if (invalidPatches) {
      return NextResponse.json({ error: copy.invalidPatches }, { status: 400 });
    }

    const lookupIds = [...new Set(parsedItems.map((item) => item.productId || item.cartItemId))];
    const lookupSlugs = [...new Set(parsedItems.map((item) => item.slug).filter(Boolean))];
    const products = await prisma.product.findMany({
      where: { isActive: true, OR: [{ id: { in: lookupIds } }, { slug: { in: lookupSlugs } }] },
      select: {
        id: true, title: true, slug: true, sku: true, price: true, discountedPrice: true, quantity: true,
        productImages: { orderBy: { order: "asc" }, take: 1, select: { url: true } },
        productVariants: { orderBy: { isDefault: "desc" }, take: 1, select: { image: true } },
      },
    });
    const resolved = parsedItems.map((item) =>
      products.find((product) => product.id === (item.productId || item.cartItemId)) ??
      products.find((product) => item.slug && product.slug === item.slug)
    );
    if (resolved.some((product) => !product)) {
      return NextResponse.json({ error: copy.unavailable }, { status: 409 });
    }

    const variantMap = getShopifyPriceVariantMap();
    const items = parsedItems.map((item, index) => {
      const product = resolved[index]!;
      const unitPrice = Number(product.discountedPrice ?? product.price);
      const shopifyVariantId = variantMap[priceKey(unitPrice)];
      if (!shopifyVariantId) throw new Error(`No Shopify variant is mapped to the price ${priceKey(unitPrice)}.`);
      const patches = item.patchSlugs.map((slug) => getPatchBySlug(slug)!);
      const configuredUnitPrice = unitPrice + patches.length * PATCH_PRICE;
      return {
        productId: product.id,
        name: product.title,
        slug: product.slug,
        sku: product.sku,
        image: product.productImages[0]?.url ?? product.productVariants[0]?.image ?? null,
        size: text(item.raw.size, 40) || null,
        color: text(item.raw.color, 40) || null,
        customName: text(item.raw.attribute?.name, 80) || null,
        customNumber: text(item.raw.attribute?.number, 20) || null,
        basePrice: unitPrice,
        unitPrice: configuredUnitPrice,
        quantity: item.quantity,
        lineTotal: configuredUnitPrice * item.quantity,
        shopifyVariantId,
        patches,
      };
    });

    const quantities = new Map<string, number>();
    for (const item of items) quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    const discount = getPromotionDiscount(items.map((item) => ({ id: item.productId, name: item.name, price: item.unitPrice, basePrice: item.basePrice, quantity: item.quantity })));
    const shipping = getShippingTotal(Math.max(0, subtotal - discount));
    const total = Math.max(0, subtotal - discount) + shipping;
    const orderId = randomUUID();
    const orderNumber = `2TS-${Date.now().toString(36).toUpperCase()}-${orderId.slice(0, 4).toUpperCase()}`;
    const consented = checkoutHasConsent(request, body);
    const attribution = consented ? parseAttribution(body) : { source: null };
    const receipt = consented ? purchaseReceipt() : null;
    const patchQuantity = items.reduce((sum, item) => sum + item.patches.length * item.quantity, 0);
    const checkoutAttributes = {
      ...Object.fromEntries(
        items
          .filter((item) => item.patches.length > 0)
          .map((item, index) => [
            `patches_${index + 1}`,
            `${item.name}${item.size ? ` (${item.size})` : ""}: ${item.patches.map((patch) => patch.label).join(", ")}`,
          ]),
      ),
      ...(patchQuantity > 0 ? { patch_addon_quantity: String(patchQuantity) } : {}),
      ...(consented && process.env.NEXT_PUBLIC_DOSCAMIS_META_PIXEL_ID
        ? metaCheckoutAttributes(body.meta, request) : {}),
    };
    const checkoutUrl = buildShopifyCheckoutUrl({
      email,
      orderId,
      lines: [
        ...items.map((item) => ({ variantId: item.shopifyVariantId, quantity: item.quantity })),
        // Patch Add-on is deliberately its own Shopify line so the shirt-only
        // automatic 3x2 promotion never discounts customization fees.
        ...(patchQuantity > 0 ? [{ variantId: getShopifyPatchVariantId(), quantity: patchQuantity }] : []),
      ],
      attributes: checkoutAttributes,
      english,
    });

    const order = await prisma.$transaction(async (tx) => {
      for (const [productId, requestedQuantity] of [...quantities.entries()].sort(([a], [b]) => a.localeCompare(b))) {
        const updated = await tx.product.updateMany({
          where: { id: productId, isActive: true, quantity: { gte: requestedQuantity } },
          data: { quantity: { decrement: requestedQuantity } },
        });
        if (updated.count !== 1) {
          const name = products.find((product) => product.id === productId)?.title ?? (english ? "A product" : "un producto");
          throw new StockError(copy.stock(name));
        }
      }

      return tx.order.create({
        data: {
          id: orderId,
          orderNumber,
          checkoutToken,
          status: "PENDING",
          paymentMethod: PaymentMethod.SHOPIFY,
          currency: "EUR",
          subtotal: money(subtotal), discount: money(discount), shipping: money(shipping), total: money(total),
          email, firstName: "", lastName: "", phone: "", address: "", city: "", country: "", postcode: "",
          notes: notes || null,
          recoveryConsent: false,
          ...(receipt ? { shopifyPayload: receipt } : {}),
          termsAcceptedAt: new Date(),
          shopifyCheckoutUrl: checkoutUrl,
          customerIp: requestIp(request),
          ...attribution,
          items: { create: items.map(({ shopifyVariantId: _shopifyVariantId, basePrice: _basePrice, patches, ...item }) => ({
            ...item,
            name: patches.length > 0
              ? `${item.name} — Patch: ${patches.map((patch) => patch.label).join(", ")}`
              : item.name,
            unitPrice: money(item.unitPrice),
            lineTotal: money(item.lineTotal),
          })) },
        },
        select: { orderNumber: true },
      });
    });

    return NextResponse.json({ orderNumber: order.orderNumber, checkoutUrl }, { status: 201 });
  } catch (error) {
    const message = error instanceof StockError ? error.message : copy.failed;
    console.error("Shopify checkout creation failed", error);
    return NextResponse.json({ error: message }, { status: error instanceof StockError ? 409 : 500 });
  }
}
