import nodemailer from "nodemailer";

export type CheckoutCartItem = {
  name: string;
  quantity: number;
  unitPrice: number;
  size?: string | null;
  color?: string | null;
  customName?: string | null;
  customNumber?: string | null;
};

type CheckoutForEmail = {
  email: string;
  currency: string;
  total: number | { toString(): string };
  cart: unknown;
  shopifyCheckoutUrl: string;
  shopifyOrderName?: string | null;
};

function getMailer() {
  const host = process.env.EMAIL_SERVER_HOST;
  const port = Number(process.env.EMAIL_SERVER_PORT || 465);
  const user = process.env.EMAIL_SERVER_USER;
  const pass = process.env.EMAIL_SERVER_PASSWORD;
  const from = process.env.EMAIL_FROM;
  if (!host || !user || !pass || !from) return null;

  return {
    from,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    }),
  };
}

function parseCart(cart: unknown): CheckoutCartItem[] {
  if (!Array.isArray(cart)) return [];
  return cart.filter((item): item is CheckoutCartItem =>
    Boolean(item) && typeof item === "object" &&
    typeof item.name === "string" && typeof item.quantity === "number" &&
    typeof item.unitPrice === "number"
  );
}

function formatMoney(value: number | { toString(): string }, currency: string) {
  return new Intl.NumberFormat("en", { style: "currency", currency }).format(Number(value));
}

function itemLines(cart: unknown, currency: string) {
  return parseCart(cart).map((item) => {
    const options = [
      item.size && `Size ${item.size}`,
      item.color && `Color ${item.color}`,
      item.customName && `Name ${item.customName}`,
      item.customNumber && `Number ${item.customNumber}`,
    ].filter(Boolean).join(", ");
    return `${item.quantity} × ${item.name}${options ? ` (${options})` : ""} — ${formatMoney(item.unitPrice * item.quantity, currency)}`;
  });
}

export async function sendShopifyPaidEmails(checkout: CheckoutForEmail) {
  const mailer = getMailer();
  if (!mailer) {
    console.warn("Shopify paid email skipped because SMTP is not configured");
    return false;
  }

  const orderName = checkout.shopifyOrderName || "your Shopify order";
  const lines = itemLines(checkout.cart, checkout.currency);
  const sends: Promise<unknown>[] = [mailer.transporter.sendMail({
    from: mailer.from,
    to: checkout.email,
    subject: `Payment received for ${orderName}`,
    text: [
      "Thank you — your payment has been confirmed.",
      "",
      `Order: ${orderName}`,
      ...lines,
      "",
      `Total: ${formatMoney(checkout.total, checkout.currency)}`,
      "",
      "We will contact you when your order is on its way.",
    ].join("\n"),
  })];

  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim()).filter(Boolean);
  if (admins.length) {
    sends.push(mailer.transporter.sendMail({
      from: mailer.from,
      to: admins,
      replyTo: checkout.email,
      subject: `[Shopify paid] ${orderName} — ${formatMoney(checkout.total, checkout.currency)}`,
      text: [
        `Customer: ${checkout.email}`,
        `Order: ${orderName}`,
        ...lines,
        "",
        `Total: ${formatMoney(checkout.total, checkout.currency)}`,
      ].join("\n"),
    }));
  }

  const results = await Promise.allSettled(sends);
  results.forEach((result) => {
    if (result.status === "rejected") console.error("Shopify paid email failed", result.reason);
  });
  return results[0]?.status === "fulfilled";
}

export async function sendCheckoutRecoveryEmail(checkout: CheckoutForEmail) {
  const mailer = getMailer();
  if (!mailer) {
    console.warn("Checkout recovery email skipped because SMTP is not configured");
    return false;
  }

  await mailer.transporter.sendMail({
    from: mailer.from,
    to: checkout.email,
    subject: "Your 2TSKits cart is waiting",
    text: [
      "You left some items in your cart.",
      "",
      ...itemLines(checkout.cart, checkout.currency),
      "",
      `Cart total: ${formatMoney(checkout.total, checkout.currency)}`,
      `Finish securely on Shopify: ${checkout.shopifyCheckoutUrl}`,
      "",
      "You received this one-time reminder because you requested a checkout reminder.",
    ].join("\n"),
  });
  return true;
}
