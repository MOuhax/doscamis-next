import { getServerSession } from "next-auth";
import { after, NextRequest, NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { isAdminEmail } from "@/lib/admin";
import { syncProcessingOrderToAirtable } from "@/lib/airtable";
import { authOptions } from "@/lib/auth";
import { sendOrderStatusEmail } from "@/lib/orderEmail";
import { prisma } from "@/lib/prismaDB";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  if (!Object.values(OrderStatus).includes(body.status)) {
    return NextResponse.json({ error: "Invalid order status" }, { status: 400 });
  }

  const current = await prisma.order.findUnique({
    where: { id },
    include: { items: { select: { productId: true, quantity: true } } },
  });
  if (!current) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (current.status === body.status) {
    if (current.status === "PROCESSING") after(() => syncProcessingOrderToAirtable(current.id));
    return NextResponse.json({ order: { id: current.id, status: current.status } });
  }

  const nextStatus: OrderStatus = body.status;
  const productQuantities = new Map<string, number>();
  current.items.forEach((item) => {
    if (item.productId) productQuantities.set(item.productId, (productQuantities.get(item.productId) ?? 0) + item.quantity);
  });

  try {
    const order = await prisma.$transaction(async (tx) => {
      if (nextStatus === "CANCELLED" && !current.stockReleasedAt) {
        for (const [productId, quantity] of [...productQuantities.entries()].sort(([a], [b]) => a.localeCompare(b))) {
          await tx.product.updateMany({ where: { id: productId }, data: { quantity: { increment: quantity } } });
        }
      }

      if (current.status === "CANCELLED" && nextStatus !== "CANCELLED" && current.stockReleasedAt) {
        for (const [productId, quantity] of [...productQuantities.entries()].sort(([a], [b]) => a.localeCompare(b))) {
          const updated = await tx.product.updateMany({
            where: { id: productId, quantity: { gte: quantity } },
            data: { quantity: { decrement: quantity } },
          });
          if (updated.count !== 1) throw new Error("Not enough stock to reopen this order.");
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          status: nextStatus,
          stockReleasedAt: nextStatus === "CANCELLED" ? current.stockReleasedAt ?? new Date() : null,
        },
        select: {
          id: true,
          status: true,
          orderNumber: true,
          email: true,
          firstName: true,
          shopifyOrderId: true,
          subtotal: true,
          discount: true,
          shipping: true,
          total: true,
          currency: true,
          address: true,
          apartment: true,
          city: true,
          country: true,
          postcode: true,
          items: {
            select: { name: true, quantity: true, unitPrice: true, size: true, color: true, customName: true, customNumber: true, image: true, slug: true },
          },
        },
      });
    });

    const { items: _items, shopifyOrderId: _shopifyOrderId, ...orderSummary } = order;
    after(async () => {
      await Promise.allSettled([
        sendOrderStatusEmail(order),
        ...(order.status === "PROCESSING" ? [syncProcessingOrderToAirtable(order.id)] : []),
      ]);
    });
    return NextResponse.json({ order: orderSummary });
  } catch (error) {
    const message = error instanceof Error && error.message === "Not enough stock to reopen this order."
      ? error.message
      : "The order status could not be updated.";
    console.error("Order status update failed", error);
    return NextResponse.json({ error: message }, { status: message.startsWith("Not enough") ? 409 : 500 });
  }
}
