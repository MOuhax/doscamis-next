import nodemailer from "nodemailer";
import type { OrderStatus, PaymentMethod } from "@prisma/client";

type EmailOrderItem = {
  name: string;
  quantity: number;
  unitPrice: number | { toString(): string };
  size?: string | null;
  customName?: string | null;
  customNumber?: string | null;
};

type EmailOrder = {
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  total: number | { toString(): string };
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  apartment?: string | null;
  city: string;
  country: string;
  postcode: string;
  notes?: string | null;
  items: EmailOrderItem[];
};

const formatMoney = (value: number | { toString(): string }) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value));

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

function itemLines(items: EmailOrderItem[]) {
  return items.map((item) => {
    const options = [
      item.size && `Size ${item.size}`,
      item.customName && `Name ${item.customName}`,
      item.customNumber && `Number ${item.customNumber}`,
    ].filter(Boolean).join(", ");
    return `${item.quantity} × ${item.name}${options ? ` (${options})` : ""} — ${formatMoney(Number(item.unitPrice) * item.quantity)}`;
  });
}

export async function sendNewOrderEmails(order: EmailOrder) {
  if (process.env.NODE_ENV !== "production" && order.email.endsWith("@example.com")) return;
  const mailer = getMailer();
  if (!mailer) {
    console.warn("Order email skipped because SMTP is not configured");
    return;
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "";
  const trackingUrl = siteUrl ? `${siteUrl.replace(/\/$/, "")}/order-tracking` : "the Track order page";
  const address = [order.address, order.apartment, `${order.postcode} ${order.city}`, order.country].filter(Boolean).join(", ");
  const lines = itemLines(order.items);
  const customerText = [
    `Hi ${order.firstName},`,
    "",
    `We received your order ${order.orderNumber}.`,
    "",
    ...lines,
    "",
    `Total: ${formatMoney(order.total)}`,
    `Payment: ${order.paymentMethod === "CASH" ? "Cash on delivery" : "Bank transfer"}`,
    `Delivery: ${address}`,
    "",
    `Track your order at ${trackingUrl} using this email address and your order number.`,
  ].join("\n");

  const recipients = (process.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim()).filter(Boolean);
  const sends: Promise<unknown>[] = [mailer.transporter.sendMail({
    from: mailer.from,
    to: order.email,
    subject: `We received your 2TSKits order ${order.orderNumber}`,
    text: customerText,
  })];

  if (recipients.length) {
    sends.push(mailer.transporter.sendMail({
      from: mailer.from,
      to: recipients,
      replyTo: order.email,
      subject: `[New order] ${order.orderNumber} — ${formatMoney(order.total)}`,
      text: [
        `Customer: ${order.firstName} ${order.lastName}`,
        `Email: ${order.email}`,
        `Phone: ${order.phone}`,
        `Delivery: ${address}`,
        `Payment: ${order.paymentMethod}`,
        "",
        ...lines,
        "",
        `Total: ${formatMoney(order.total)}`,
        `Notes: ${order.notes || "None"}`,
        "",
        siteUrl ? `Manage this order: ${siteUrl.replace(/\/$/, "")}/admin` : "Open the admin dashboard to manage this order.",
      ].join("\n"),
    }));
  }

  const results = await Promise.allSettled(sends);
  results.forEach((result) => {
    if (result.status === "rejected") console.error("Order notification email failed", result.reason);
  });
}

export async function sendOrderStatusEmail(order: Pick<EmailOrder, "orderNumber" | "status" | "email" | "firstName">) {
  if (process.env.NODE_ENV !== "production" && order.email.endsWith("@example.com")) return;
  const mailer = getMailer();
  if (!mailer) return;
  const friendlyStatus = order.status.toLowerCase().replaceAll("_", " ");
  try {
    await mailer.transporter.sendMail({
      from: mailer.from,
      to: order.email,
      subject: `Your order ${order.orderNumber} is now ${friendlyStatus}`,
      text: [`Hi ${order.firstName},`, "", `Your 2TSKits order ${order.orderNumber} is now ${friendlyStatus}.`, "", "Thank you for shopping with us."].join("\n"),
    });
  } catch (error) {
    console.error("Order status email failed", error);
  }
}
