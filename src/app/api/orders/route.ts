import { randomUUID } from "node:crypto";
import { after, NextRequest, NextResponse } from "next/server";
import { PaymentMethod, Prisma } from "@prisma/client";
import { getPromotionDiscount, getShippingTotal } from "@/lib/commerce";
import { sendNewOrderEmails } from "@/lib/orderEmail";
import { prisma } from "@/lib/prismaDB";

type IncomingItem = {
  id?: unknown;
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

    const quantities = new Map<string, number>();
    for (const item of rawItems) {
      const productId = text(item.id, 64);
      const quantity = Number(item.quantity);
      if (!productId || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return NextResponse.json({ error: "One or more cart items are invalid." }, { status: 400 });
      }
      quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
    }

    const products = await prisma.product.findMany({
      where: { id: { in: [...quantities.keys()] } },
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

    if (products.length !== quantities.size) {
      return NextResponse.json({ error: "A product in your cart is no longer available." }, { status: 409 });
    }

    const pricedItems = rawItems.map((rawItem) => {
      const product = products.find((entry) => entry.id === String(rawItem.id))!;
      const quantity = Number(rawItem.quantity);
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
        size: text(rawItem.size, 40) || null,
        color: text(rawItem.color, 40) || null,
        customName: text(rawItem.attribute?.name, 80) || null,
        customNumber: text(rawItem.attribute?.number, 20) || null,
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

    const order = await prisma.$transaction(async (tx) => {
      for (const [productId, requestedQuantity] of [...quantities.entries()].sort(([a], [b]) => a.localeCompare(b))) {
        const updated = await tx.product.updateMany({
          where: { id: productId, quantity: { gte: requestedQuantity } },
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
