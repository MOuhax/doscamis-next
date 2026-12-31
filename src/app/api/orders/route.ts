import { randomUUID } from "node:crypto";
import { after, NextRequest, NextResponse } from "next/server";
import { PaymentMethod, Prisma } from "@prisma/client";
import { getPromotionDiscount, getShippingTotal } from "@/lib/commerce";
import { checkoutHasConsent } from "@/lib/checkoutConsent.server";
import { parseAttribution } from "@/lib/attribution-server";
import { sendNewOrderEmails } from "@/lib/orderEmail";
import { prisma } from "@/lib/prismaDB";

type IncomingItem = {
  id?: unknown;
  productId?: unknown;
  slug?: unknown;
  quantity?: unknown;
  size?: unknown;
  color?: unknown;
  attribute?: { name?: unknown; number?: unknown };
};

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const money = (value: number) => new Prisma.Decimal(value.toFixed(2));

class StockError extends Error {}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const checkoutToken = text(body.checkoutToken, 64);
    const rawItems: IncomingItem[] = Array.isArray(body.items) ? body.items : [];
    const email = text(body.email, 254).toLowerCase();
    const firstName = text(body.firstName, 80);
    const lastName = text(body.lastName, 80);
    const phone = text(body.phone, 40);
    const address = text(body.address, 200);
    const city = text(body.city, 100);
    const country = text(body.country, 100);
    const postcode = text(body.postcode, 30);

    if (!email || !firstName || !lastName || !phone || !address || !city || !country || !postcode) {
      return NextResponse.json({ error: "Please complete all required checkout fields." }, { status: 400 });
    }
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(checkoutToken)) {
      return NextResponse.json({ error: "This checkout session is invalid. Please refresh and try again." }, { status: 400 });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (rawItems.length === 0 || rawItems.length > 50) {
      return NextResponse.json({ error: "Your cart is empty or contains too many items." }, { status: 400 });
    }

    const existingOrder = await prisma.order.findUnique({
      where: { checkoutToken },
      select: { email: true, orderNumber: true, total: true },
    });
    if (existingOrder) {
      if (existingOrder.email !== email) {
        return NextResponse.json({ error: "This checkout session has already been used." }, { status: 409 });
      }
      return NextResponse.json({ orderNumber: existingOrder.orderNumber, total: Number(existingOrder.total) });
    }

    const parsedItems = rawItems.map((item) => {
      const cartItemId = text(item.id, 200);
      const productId = text(item.productId, 64);
      const slug = text(item.slug, 200);
      const quantity = Number(item.quantity);
      return { raw: item, cartItemId, productId, slug, quantity };
    });

    if (parsedItems.some(({ cartItemId, quantity }) =>
      !cartItemId || !Number.isInteger(quantity) || quantity < 1 || quantity > 20
    )) {
      return NextResponse.json({ error: "One or more cart items are invalid." }, { status: 400 });
    }

    const lookupIds = [...new Set(parsedItems.map((item) => item.productId || item.cartItemId))];
    const lookupSlugs = [...new Set(parsedItems.map((item) => item.slug).filter(Boolean))];

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { id: { in: lookupIds } },
          { slug: { in: lookupSlugs } },
        ],
      },
      select: {
        id: true,
        title: true,
        slug: true,
        sku: true,
        price: true,
        discountedPrice: true,
        quantity: true,
        productImages: { orderBy: { order: "asc" }, take: 1, select: { url: true } },
        productVariants: { orderBy: { isDefault: "desc" }, take: 1, select: { image: true } },
      },
    });

    const resolvedProducts = parsedItems.map((item) =>
      products.find((product) => product.id === (item.productId || item.cartItemId)) ??
      products.find((product) => item.slug && product.slug === item.slug)
    );

    if (resolvedProducts.some((product) => !product)) {
      return NextResponse.json({ error: "A product in your cart is no longer available." }, { status: 409 });
    }

    const quantities = new Map<string, number>();
    resolvedProducts.forEach((product, index) => {
      const productId = product!.id;
      quantities.set(productId, (quantities.get(productId) ?? 0) + parsedItems[index].quantity);
    });

    const pricedItems = parsedItems.map((item, index) => {
      const product = resolvedProducts[index]!;
      const quantity = item.quantity;
      if (quantity > product.quantity) {
        throw new Error(`Only ${product.quantity} of ${product.title} are currently available.`);
      }
      const unitPrice = Number(product.discountedPrice ?? product.price);
      return {
        productId: product.id,
        name: product.title,
        slug: product.slug,
        sku: product.sku,
        image: product.productImages[0]?.url ?? product.productVariants[0]?.image,
        size: text(item.raw.size, 40) || null,
        color: text(item.raw.color, 40) || null,
        customName: text(item.raw.attribute?.name, 80) || null,
        customNumber: text(item.raw.attribute?.number, 20) || null,
        unitPrice,
        quantity,
        lineTotal: unitPrice * quantity,
      };
    });

    const subtotal = pricedItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const discount = getPromotionDiscount(pricedItems.map((item) => ({
      id: item.productId,
      name: item.name,
      price: item.unitPrice,
      quantity: item.quantity,
    })));
    const shipping = getShippingTotal(Math.max(0, subtotal - discount));
    const total = Math.max(0, subtotal - discount) + shipping;
    const paymentMethod = body.payment === "bank" ? PaymentMethod.BANK : PaymentMethod.CASH;
    const orderNumber = `2TS-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 4).toUpperCase()}`;
    const attribution = checkoutHasConsent(request, body) ? parseAttribution(body) : { source: null };

    const order = await prisma.$transaction(async (tx) => {
      for (const [productId, requestedQuantity] of [...quantities.entries()].sort(([a], [b]) => a.localeCompare(b))) {
        const updated = await tx.product.updateMany({
          where: { id: productId, isActive: true, quantity: { gte: requestedQuantity } },
          data: { quantity: { decrement: requestedQuantity } },
        });
        if (updated.count !== 1) {
          const productName = products.find((product) => product.id === productId)?.title ?? "A product";
          throw new StockError(`${productName} no longer has enough stock for this order.`);
        }
      }

      return tx.order.create({
        data: {
          orderNumber,
          checkoutToken,
          paymentMethod,
          subtotal: money(subtotal),
          discount: money(discount),
          shipping: money(shipping),
          total: money(total),
          email,
          firstName,
          lastName,
          phone,
          address,
          apartment: text(body.apartment, 100) || null,
          city,
          country,
          postcode,
          notes: text(body.notes, 2000) || null,
          ...attribution,
          items: {
            create: pricedItems.map((item) => ({
              ...item,
              unitPrice: money(item.unitPrice),
              lineTotal: money(item.lineTotal),
            })),
          },
        },
        include: { items: true },
      });
    });

    after(() => sendNewOrderEmails(order));

    return NextResponse.json({
      orderNumber: order.orderNumber,
      total: Number(order.total),
    }, { status: 201 });
  } catch (error) {
    const message = error instanceof StockError || (error instanceof Error && error.message.startsWith("Only "))
      ? error.message
      : "We could not place your order. Please try again.";
    console.error("Order creation failed", error);
    return NextResponse.json({ error: message }, { status: error instanceof StockError || message.startsWith("Only ") ? 409 : 500 });
  }
}
