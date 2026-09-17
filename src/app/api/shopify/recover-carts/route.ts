import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prismaDB";
import { sendCheckoutRecoveryEmail } from "@/lib/shopifyEmail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const delayMinutes = Math.max(5, Number(process.env.CART_RECOVERY_DELAY_MINUTES || 10));
  const dueBefore = new Date(Date.now() - delayMinutes * 60_000);
  const notOlderThan = new Date(Date.now() - 24 * 60 * 60_000);
  const due = await prisma.order.findMany({
    where: {
      paymentMethod: "SHOPIFY",
      status: "PENDING",
      recoveryConsent: true,
      recoverySentAt: null,
      shopifyCheckoutUrl: { not: null },
      createdAt: { gte: notOlderThan, lte: dueBefore },
    },
    include: { items: true },
    orderBy: { createdAt: "asc" },
    take: 50,
  });

  let sent = 0;
  for (const order of due) {
    const claimedAt = new Date();
    try {
      const claimed = await prisma.order.updateMany({
        where: { id: order.id, status: "PENDING", recoverySentAt: null },
        data: { recoverySentAt: claimedAt },
      });
      if (claimed.count !== 1) continue;

      const delivered = await sendCheckoutRecoveryEmail({
        email: order.email,
        currency: order.currency,
        total: order.total,
        cart: order.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          size: item.size,
          color: item.color,
          customName: item.customName,
          customNumber: item.customNumber,
        })),
        shopifyCheckoutUrl: order.shopifyCheckoutUrl!,
      });
      if (!delivered) {
        await prisma.order.updateMany({ where: { id: order.id, status: "PENDING", recoverySentAt: claimedAt }, data: { recoverySentAt: null } });
        continue;
      }
      sent += 1;
    } catch (error) {
      console.error("Checkout recovery email failed", { orderId: order.id, error });
      await prisma.order.updateMany({ where: { id: order.id, status: "PENDING", recoverySentAt: claimedAt }, data: { recoverySentAt: null } });
    }
  }

  return NextResponse.json({ checked: due.length, sent });
}
