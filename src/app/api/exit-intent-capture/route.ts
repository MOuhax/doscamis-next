import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prismaDB";

export const runtime = "nodejs";

type CartItem = {
  id: string | number;
  name: string;
  price: number;
  quantity: number;
};

type ExitIntentPayload = {
  email: string;
  cartItems: CartItem[];
  cartTotal: number;
};

export async function POST(request: NextRequest) {
  // The inherited recovery flow stores leads as orders in the shared database.
  if (process.env.DOSCAMIS_ENABLE_EXIT_CAPTURE !== "true") {
    return new NextResponse(null, { status: 404 });
  }
  try {
    const body: ExitIntentPayload = await request.json();
    const { email, cartItems, cartTotal } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // Store as a pending order for recovery
    // This uses the existing Order model with PENDING status
    const existingPending = await prisma.order.findFirst({
      where: {
        email,
        status: "PENDING",
        paymentMethod: "EXIT_INTENT",
      },
      orderBy: { createdAt: "desc" },
    });

    // If there's a recent pending exit intent order, update it
    if (existingPending) {
      const hoursSinceCreated = (Date.now() - existingPending.createdAt.getTime()) / (1000 * 60 * 60);

      if (hoursSinceCreated < 24) {
        // Update existing pending order with new cart data
        await prisma.order.update({
          where: { id: existingPending.id },
          data: {
            subtotal: cartTotal,
            total: cartTotal,
            recoveryConsent: true,
            recoverySentAt: null, // Reset so they can receive another email
            items: {
              deleteMany: {},
              create: cartItems.map((item) => ({
                productId: String(item.id),
                name: item.name,
                quantity: item.quantity,
                unitPrice: item.price,
                lineTotal: item.price * item.quantity,
              })),
            },
          },
        });

        return NextResponse.json({
          success: true,
          message: "Cart updated for recovery"
        });
      }
    }

    // Create a new pending order for exit intent recovery
    const orderNumber = `EI-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const checkoutToken = `exit-${crypto.randomUUID()}`;

    await prisma.order.create({
      data: {
        orderNumber,
        checkoutToken,
        email,
        status: "PENDING",
        paymentMethod: "EXIT_INTENT",
        subtotal: cartTotal,
        total: cartTotal,
        currency: "EUR",
        // Placeholder values for required fields (exit intent only has email)
        firstName: "",
        lastName: "",
        phone: "",
        address: "",
        city: "",
        country: "",
        postcode: "",
        recoveryConsent: true,
        items: {
          create: cartItems.map((item) => ({
            productId: String(item.id),
            name: item.name,
            quantity: item.quantity,
            unitPrice: item.price,
            lineTotal: item.price * item.quantity,
          })),
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Email captured for cart recovery"
    });

  } catch (error) {
    console.error("Exit intent capture failed:", error);
    return NextResponse.json(
      { error: "Failed to capture email" },
      { status: 500 }
    );
  }
}
