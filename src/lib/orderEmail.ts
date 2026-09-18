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
  new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(Number(value));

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
      item.size && `Taglia ${item.size}`,
      item.customName && `Nome ${item.customName}`,
      item.customNumber && `Numero ${item.customNumber}`,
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
  const trackingUrl = siteUrl ? `${siteUrl.replace(/\/$/, "")}/order-tracking` : "la pagina Traccia ordine";
  const address = [order.address, order.apartment, `${order.postcode} ${order.city}`, order.country].filter(Boolean).join(", ");
  const lines = itemLines(order.items);
  const customerText = [
    `Ciao ${order.firstName},`,
    "",
    `Abbiamo ricevuto il tuo ordine ${order.orderNumber}.`,
    "",
    ...lines,
    "",
    `Totale: ${formatMoney(order.total)}`,
    `Pagamento: ${order.paymentMethod === "CASH" ? "Contrassegno" : "Bonifico bancario"}`,
    `Spedizione: ${address}`,
    "",
    `Puoi tracciare il tuo ordine su ${trackingUrl} usando questa email e il numero d'ordine.`,
    "",
    "Grazie per aver scelto 2TSKits!",
  ].join("\n");

  const recipients = (process.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim()).filter(Boolean);
  const sends: Promise<unknown>[] = [mailer.transporter.sendMail({
    from: mailer.from,
    to: order.email,
    subject: `Ordine 2TSKits ricevuto: ${order.orderNumber}`,
    text: customerText,
  })];

  if (recipients.length) {
    sends.push(mailer.transporter.sendMail({
      from: mailer.from,
      to: recipients,
      replyTo: order.email,
      subject: `[Nuovo ordine] ${order.orderNumber} — ${formatMoney(order.total)}`,
      text: [
        `Cliente: ${order.firstName} ${order.lastName}`,
        `Email: ${order.email}`,
        `Telefono: ${order.phone}`,
        `Spedizione: ${address}`,
        `Pagamento: ${order.paymentMethod}`,
        "",
        ...lines,
        "",
        `Totale: ${formatMoney(order.total)}`,
        `Note: ${order.notes || "Nessuna"}`,
        "",
        siteUrl ? `Gestisci ordine: ${siteUrl.replace(/\/$/, "")}/admin` : "Apri il pannello admin per gestire questo ordine.",
      ].join("\n"),
    }));
  }

  const results = await Promise.allSettled(sends);
  results.forEach((result) => {
    if (result.status === "rejected") console.error("Order notification email failed", result.reason);
  });
}

const statusTranslations: Record<string, string> = {
  pending: "in attesa",
  processing: "in lavorazione",
  shipped: "spedito",
  delivered: "consegnato",
  cancelled: "annullato",
  refunded: "rimborsato",
};

export async function sendOrderStatusEmail(order: Pick<EmailOrder, "orderNumber" | "status" | "email" | "firstName">) {
  if (process.env.NODE_ENV !== "production" && order.email.endsWith("@example.com")) return;
  const mailer = getMailer();
  if (!mailer) return;
  const friendlyStatus = statusTranslations[order.status.toLowerCase()] || order.status.toLowerCase().replaceAll("_", " ");
  try {
    await mailer.transporter.sendMail({
      from: mailer.from,
      to: order.email,
      subject: `Il tuo ordine ${order.orderNumber} è ora ${friendlyStatus}`,
      text: [`Ciao ${order.firstName},`, "", `Il tuo ordine 2TSKits ${order.orderNumber} è ora ${friendlyStatus}.`, "", "Grazie per aver scelto 2TSKits!"].join("\n"),
    });
  } catch (error) {
    console.error("Order status email failed", error);
  }
}
