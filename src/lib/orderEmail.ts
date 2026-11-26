import nodemailer from "nodemailer";
import type { OrderStatus, PaymentMethod } from "@prisma/client";
import {
  adminOrderEmailHtml,
  customerOrderEmailHtml,
  formatMoney as formatMoneyTpl,
  getSiteUrl,
  statusEmailHtml,
  type EmailItem,
} from "./emailTemplate";

type EmailOrderItem = {
  name: string;
  quantity: number;
  unitPrice: number | { toString(): string };
  size?: string | null;
  color?: string | null;
  customName?: string | null;
  customNumber?: string | null;
  image?: string | null;
  slug?: string | null;
};

type EmailOrder = {
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  subtotal?: number | { toString(): string } | null;
  discount?: number | { toString(): string } | null;
  shipping?: number | { toString(): string } | null;
  total: number | { toString(): string };
  currency?: string | null;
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
      item.color && `Colore ${item.color}`,
      item.customName && `Nome ${item.customName}`,
      item.customNumber && `Numero ${item.customNumber}`,
    ].filter(Boolean).join(", ");
    return `${item.quantity} × ${item.name}${options ? ` (${options})` : ""} — ${formatMoney(Number(item.unitPrice) * item.quantity)}`;
  });
}

function toTemplateItems(items: EmailOrderItem[]): EmailItem[] {
  return items.map((item) => ({
    name: item.name,
    quantity: item.quantity,
    unitPrice: Number(item.unitPrice),
    lineTotal: Number(item.unitPrice) * item.quantity,
    size: item.size,
    color: item.color,
    customName: item.customName,
    customNumber: item.customNumber,
    image: item.image,
    slug: item.slug,
  }));
}

function paymentLabel(method: PaymentMethod) {
  if (method === "CASH") return "Pagamento online";
  if (method === "BANK") return "Bonifico bancario";
  if (method === "SHOPIFY") return "Carta / pagamento online (Shopify)";
  return String(method);
}

export async function sendNewOrderEmails(order: EmailOrder) {
  if (process.env.NODE_ENV !== "production" && order.email.endsWith("@example.com")) return;
  const mailer = getMailer();
  if (!mailer) {
    console.warn("Order email skipped because SMTP is not configured");
    return;
  }

  const siteUrl = getSiteUrl();
  const trackingUrl = `${siteUrl}/order-tracking`;
  const address = [order.address, order.apartment, `${order.postcode} ${order.city}`, order.country].filter(Boolean).join(", ");
  const lines = itemLines(order.items);
  const currency = order.currency || "EUR";
  const templateItems = toTemplateItems(order.items);
  const numeric = {
    subtotal: order.subtotal != null ? Number(order.subtotal) : null,
    discount: order.discount != null ? Number(order.discount) : null,
    shipping: order.shipping != null ? Number(order.shipping) : null,
    total: Number(order.total),
  };
  const payLabel = paymentLabel(order.paymentMethod);

  const customerText = [
    `Ciao ${order.firstName},`,
    "",
    `Abbiamo ricevuto il tuo ordine ${order.orderNumber}. Ecco i dettagli del tuo ordine:`,
    "",
    ...lines,
    "",
    ...(numeric.subtotal != null ? [`Subtotale: ${formatMoneyTpl(numeric.subtotal, currency)}`] : []),
    ...(numeric.discount != null && numeric.discount > 0 ? [`Sconto: -${formatMoneyTpl(numeric.discount, currency)}`] : []),
    ...(numeric.shipping != null ? [`Spedizione: ${numeric.shipping > 0 ? formatMoneyTpl(numeric.shipping, currency) : "Gratuita"}`] : []),
    `Totale: ${formatMoneyTpl(numeric.total, currency)}`,
    `Spedizione: ${address}`,
    "",
    `Traccia il tuo ordine: ${trackingUrl}`,
    "",
    "Grazie per aver scelto 2TSKits!",
  ].join("\n");

  const customerHtml = customerOrderEmailHtml({
    firstName: order.firstName,
    orderNumber: order.orderNumber,
    items: templateItems,
    subtotal: numeric.subtotal,
    discount: numeric.discount,
    shipping: numeric.shipping,
    total: numeric.total,
    currency,
    paymentLabel: payLabel,
    address,
    trackingUrl,
    siteUrl,
  });

  const recipients = (process.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim()).filter(Boolean);
  const sends: Promise<unknown>[] = [mailer.transporter.sendMail({
    from: mailer.from,
    to: order.email,
    subject: `Ordine 2TSKits ricevuto: ${order.orderNumber}`,
    text: customerText,
    html: customerHtml,
  })];

  if (recipients.length) {
    const adminText = [
      `Cliente: ${order.firstName} ${order.lastName}`,
      `Email: ${order.email}`,
      `Telefono: ${order.phone}`,
      `Spedizione: ${address}`,
      `Pagamento: ${order.paymentMethod}`,
      "",
      ...lines,
      "",
      ...(numeric.subtotal != null ? [`Subtotale: ${formatMoneyTpl(numeric.subtotal, currency)}`] : []),
      `Totale: ${formatMoneyTpl(numeric.total, currency)}`,
      `Note: ${order.notes || "Nessuna"}`,
      "",
      `Gestisci ordine: ${siteUrl}/admin`,
    ].join("\n");
    sends.push(mailer.transporter.sendMail({
      from: mailer.from,
      to: recipients,
      replyTo: order.email,
      subject: `[Nuovo ordine] ${order.orderNumber} — ${formatMoneyTpl(numeric.total, currency)}`,
      text: adminText,
      html: adminOrderEmailHtml({
        orderNumber: order.orderNumber,
        customerName: `${order.firstName} ${order.lastName}`.trim(),
        email: order.email,
        phone: order.phone,
        address,
        paymentLabel: `${payLabel} (${order.paymentMethod})`,
        notes: order.notes,
        items: templateItems,
        total: numeric.total,
        currency,
        adminUrl: `${siteUrl}/admin`,
      }),
    }));
  }

  const results = await Promise.allSettled(sends);
  results.forEach((result) => {
    if (result.status === "rejected") console.error("Order notification email failed", result.reason);
  });
}

const statusTranslations: Record<string, string> = {
  pending: "in attesa",
  confirmed: "confermato",
  processing: "in lavorazione",
  shipped: "spedito",
  delivered: "consegnato",
  cancelled: "annullato",
  refunded: "rimborsato",
};

type StatusEmailOrder = Pick<EmailOrder, "orderNumber" | "status" | "email" | "firstName"> & { shopifyOrderId?: string | null } &
  Partial<Pick<EmailOrder, "subtotal" | "discount" | "shipping" | "total" | "currency" | "address" | "apartment" | "city" | "country" | "postcode" | "items">>;

// Orders synced from the Shopify webhook keep the short email with the order number.
// Manual orders (customer paid but the webhook never matched) get the item details instead,
// without the internal order number, since it doesn't match anything the customer received.
export async function sendOrderStatusEmail(order: StatusEmailOrder) {
  if (process.env.NODE_ENV !== "production" && order.email.endsWith("@example.com")) return;
  const mailer = getMailer();
  if (!mailer) return;
  const friendlyStatus = statusTranslations[order.status.toLowerCase()] || order.status.toLowerCase().replaceAll("_", " ");
  const siteUrl = getSiteUrl();
  const trackingUrl = `${siteUrl}/order-tracking`;

  if (order.shopifyOrderId) {
    try {
      await mailer.transporter.sendMail({
        from: mailer.from,
        to: order.email,
        subject: `Il tuo ordine ${order.orderNumber} è ora ${friendlyStatus}`,
        text: [`Ciao ${order.firstName},`, "", `Il tuo ordine 2TSKits ${order.orderNumber} è ora ${friendlyStatus}.`, `Traccialo qui: ${trackingUrl}`, "", "Grazie per aver scelto 2TSKits!"].join("\n"),
        html: statusEmailHtml({ firstName: order.firstName, orderNumber: order.orderNumber, statusLabel: friendlyStatus, trackingUrl, siteUrl }),
      });
    } catch (error) {
      console.error("Order status email failed", error);
    }
    return;
  }

  const currency = order.currency || "EUR";
  const items = order.items ?? [];
  const total = order.total != null ? Number(order.total) : null;
  const address = order.address
    ? [order.address, order.apartment, `${order.postcode ?? ""} ${order.city ?? ""}`.trim(), order.country].filter(Boolean).join(", ")
    : null;
  try {
    await mailer.transporter.sendMail({
      from: mailer.from,
      to: order.email,
      subject: `Il tuo ordine 2TSKits è ora ${friendlyStatus}`,
      text: [
        `Ciao ${order.firstName},`,
        "",
        `Il tuo ordine 2TSKits è ora ${friendlyStatus}.`,
        ...(items.length ? ["", "Il tuo ordine:", ...itemLines(items)] : []),
        ...(total != null ? [`Totale: ${formatMoneyTpl(total, currency)}`] : []),
        ...(address ? [`Spedizione: ${address}`] : []),
        "",
        `Traccialo qui: ${trackingUrl}`,
        "",
        "Grazie per aver scelto 2TSKits!",
      ].join("\n"),
      html: statusEmailHtml({
        firstName: order.firstName,
        statusLabel: friendlyStatus,
        trackingUrl,
        siteUrl,
        items: toTemplateItems(items),
        subtotal: order.subtotal != null ? Number(order.subtotal) : null,
        discount: order.discount != null ? Number(order.discount) : null,
        shipping: order.shipping != null ? Number(order.shipping) : null,
        total,
        currency,
        address,
      }),
    });
  } catch (error) {
    console.error("Order status email failed", error);
  }
}
