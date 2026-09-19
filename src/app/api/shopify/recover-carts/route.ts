import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prismaDB";
import { sendCheckoutRecoveryEmail } from "@/lib/shopifyEmail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Series (hardcoded): email 1 at +60 min, email 2 ~24h after abandon,
// email 3 with -10% code ~48h after abandon. Only CRON_SECRET stays in env.
const MAX_STEPS = 3;
const FIRST_DELAY_MINUTES = 60;
const STEP2_DELAY_HOURS = 23;
const STEP3_DELAY_HOURS = 24;
const MAX_AGE_DAYS = 7;
const DISCOUNT_CODE = "CALCIO10";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const discountCode = DISCOUNT_CODE;

  const dueBefore = new Date(now.getTime() - FIRST_DELAY_MINUTES * 60_000);
  const oldest = new Date(now.getTime() - MAX_AGE_DAYS * 24 * 60 * 60_000);

  const candidates = await prisma.order.findMany({
    where: {
      status: "PENDING",
      recoveryStep: { lt: MAX_STEPS },
      createdAt: { gte: oldest },
      OR: [
        { nextRecoveryAt: null },
        { nextRecoveryAt: { lte: now } },
      ],
    },
    include: { items: true },
    orderBy: { createdAt: "asc" },
    take: 50,
  });

  let sent = 0;
  const byStep: Record<string, number> = { "1": 0, "2": 0, "3": 0 };

  for (const order of candidates) {
    const step = order.recoveryStep ?? 0;
    if (step < 0 || step >= MAX_STEPS) continue;

    // Eligibility per payment method
    if (order.paymentMethod === "SHOPIFY") {
      if (!order.shopifyCheckoutUrl) continue;
    } else if (order.paymentMethod === "EXIT_INTENT") {
      if (!order.recoveryConsent) continue;
    } else {
      continue;
    }

    // First email waits for the initial delay; follow-ups / retries use nextRecoveryAt
    if (step === 0 && !order.nextRecoveryAt && order.createdAt > dueBefore) continue;
    if (order.nextRecoveryAt && order.nextRecoveryAt > now) continue;

    // Lease the order for 1h so concurrent cron ticks don't double-send
    const leaseUntil = new Date(now.getTime() + 60 * 60_000);
    try {
      const claimed = await prisma.order.updateMany({
        where: {
          id: order.id,
          status: "PENDING",
          recoveryStep: step,
          OR: [{ nextRecoveryAt: null }, { nextRecoveryAt: { lte: now } }],
        },
        data: { nextRecoveryAt: leaseUntil },
      });
      if (claimed.count !== 1) continue;

      const firstSent = order.recoverySentAt ?? now;
      const recoveryUrl =
        order.paymentMethod === "EXIT_INTENT"
          ? `${process.env.NEXT_PUBLIC_SITE_URL || "https://2tskitsofficial.com"}/cart`
          : order.shopifyCheckoutUrl!;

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
          image: item.image,
          slug: item.slug,
        })),
        shopifyCheckoutUrl: recoveryUrl,
        isExitIntent: order.paymentMethod === "EXIT_INTENT",
        recoveryStep: step,
        // Discount only on the last email (step index 2 → email 3)
        discountCode: step === 2 ? discountCode : null,
      });

      if (!delivered) {
        // SMTP not configured — retry in 30 min without advancing the step
        await prisma.order.updateMany({
          where: { id: order.id, status: "PENDING", recoveryStep: step, nextRecoveryAt: leaseUntil },
          data: { nextRecoveryAt: new Date(now.getTime() + 30 * 60_000) },
        });
        continue;
      }

      const nextStep = step + 1;
      const nextAt =
        nextStep >= MAX_STEPS
          ? null
          : new Date(
              now.getTime() +
                (step === 0 ? STEP2_DELAY_HOURS : STEP3_DELAY_HOURS) * 60 * 60_000
            );
      await prisma.order.update({
        where: { id: order.id },
        data: {
          recoveryStep: nextStep,
          nextRecoveryAt: nextAt,
          recoverySentAt: firstSent,
        },
      });
      sent += 1;
      byStep[String(nextStep)] += 1;
    } catch (error) {
      console.error("Checkout recovery email failed", { orderId: order.id, step, error });
      await prisma.order.updateMany({
        where: { id: order.id, status: "PENDING", recoveryStep: step },
        data: { nextRecoveryAt: new Date(Date.now() + 30 * 60_000) },
      });
    }
  }

  return NextResponse.json({ checked: candidates.length, sent, byStep });
}
