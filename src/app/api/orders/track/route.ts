import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prismaDB";

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const orderNumber = text(body.orderNumber, 40).toUpperCase();
  const email = text(body.email, 254).toLowerCase();

  if (!orderNumber || !email) {
    return NextResponse.json({ error: "Enter your order number and billing email." }, { status: 400 });
  }

  const order = await prisma.order.findFirst({
    where: { orderNumber, email },
    select: {
      orderNumber: true,
      status: true,
      total: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { items: true } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "We could not find an order matching those details." }, { status: 404 });
  }

  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      total: Number(order.total),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      itemCount: order._count.items,
    },
  });
}
