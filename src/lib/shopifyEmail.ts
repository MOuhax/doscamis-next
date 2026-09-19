import nodemailer from "nodemailer";
import {
  formatMoney as formatMoneyTpl,
  getSiteUrl,
  recoveryEmailHtml,
  shopifyPaidEmailHtml,
  type EmailItem,
} from "./emailTemplate";

export type CheckoutCartItem = {
  name: string;
  quantity: number;
  unitPrice: number;
  size?: string | null;
  color?: string | null;
  customName?: string | null;
  customNumber?: string | null;
  image?: string | null;
  slug?: string | null;
};

type CheckoutForEmail = {
  email: string;
  currency: string;
  total: number | { toString(): string };
  cart: unknown;
  shopifyCheckoutUrl: string;
  shopifyOrderName?: string | null;
  shopifyOrderStatusUrl?: string | null;
  isExitIntent?: boolean;
  recoveryStep?: number;
  discountCode?: string | null;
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
    typeof (item as CheckoutCartItem).name === "string" &&
    typeof (item as CheckoutCartItem).quantity === "number" &&
    typeof (item as CheckoutCartItem).unitPrice === "number"
  );
}

function formatMoney(value: number | { toString(): string }, currency: string) {
  return new Intl.NumberFormat("it-IT", { style: "currency", currency }).format(Number(value));
}

function itemLines(cart: unknown, currency: string) {
  return parseCart(cart).map((item) => {
    const options = [
      item.size && `Taglia ${item.size}`,
      item.color && `Colore ${item.color}`,
      item.customName && `Nome ${item.customName}`,
      item.customNumber && `Numero ${item.customNumber}`,
    ].filter(Boolean).join(", ");
    return `${item.quantity} × ${item.name}${options ? ` (${options})` : ""} — ${formatMoney(item.unitPrice * item.quantity, currency)}`;
  });
}

function toTemplateItems(cart: unknown): EmailItem[] {
  return parseCart(cart).map((item) => ({
    name: item.name,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.unitPrice * item.quantity,
    size: item.size,
    color: item.color,
    customName: item.customName,
    customNumber: item.customNumber,
    image: item.image,
    slug: item.slug,
  }));
}

export async function sendShopifyPaidEmails(checkout: CheckoutForEmail) {
  const mailer = getMailer();
  if (!mailer) {
    console.warn("Shopify paid email skipped because SMTP is not configured");
    return false;
  }

  const siteUrl = getSiteUrl();
  const orderName = checkout.shopifyOrderName || "il tuo ordine";
  const lines = itemLines(checkout.cart, checkout.currency);
  const totalNumber = Number(checkout.total);
  const templateItems = toTemplateItems(checkout.cart);
  const textBody = [
    "Grazie! Il tuo pagamento è stato confermato.",
    "",
    `Ordine: ${orderName}`,
    ...lines,
    "",
    `Totale: ${formatMoney(checkout.total, checkout.currency)}`,
    "",
    "Ti contatteremo quando il tuo ordine sarà in viaggio.",
    "",
    "Grazie per aver scelto 2TSKits!",
  ].join("\n");

  const sends: Promise<unknown>[] = [mailer.transporter.sendMail({
    from: mailer.from,
    to: checkout.email,
    subject: `Pagamento ricevuto per ${orderName}`,
    text: textBody,
    html: shopifyPaidEmailHtml({
      orderName,
      items: templateItems,
      total: totalNumber,
      currency: checkout.currency,
      statusUrl: checkout.shopifyOrderStatusUrl || null,
      siteUrl,
    }),
  })];

  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim()).filter(Boolean);
  if (admins.length) {
    sends.push(mailer.transporter.sendMail({
      from: mailer.from,
      to: admins,
      replyTo: checkout.email,
      subject: `[Shopify paid] ${orderName} — ${formatMoneyTpl(totalNumber, checkout.currency)}`,
      text: [
        `Customer: ${checkout.email}`,
        `Order: ${orderName}`,
        ...lines,
        "",
        `Total: ${formatMoney(checkout.total, checkout.currency)}`,
      ].join("\n"),
      html: shopifyPaidEmailHtml({
        orderName: `${orderName} — ${checkout.email}`,
        items: templateItems,
        total: totalNumber,
        currency: checkout.currency,
        siteUrl,
      }),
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

  const siteUrl = getSiteUrl();
  const isExitIntent = checkout.isExitIntent ?? false;
  // recoveryStep is 0-based internally, email numbers are 1-based (1, 2, 3)
  const step = Math.min(2, Math.max(0, checkout.recoveryStep ?? 0));
  const emailNumber = step + 1;
  const discountCode = checkout.discountCode?.trim() || null;
  const templateItems = toTemplateItems(checkout.cart);

  const ctaText = isExitIntent
    ? "Torna al carrello"
    : "Completa il pagamento";

  const subjects = [
    "⚡ Il tuo carrello 2TSKits ti aspetta!",
    "⏳ Il tuo carrello sta per scadere — ultimi pezzi disponibili",
    discountCode
      ? `🎁 -10% per te: ${discountCode} — ultima chiamata per il tuo carrello`
      : "🎁 -10% per te — ultima chiamata per il tuo carrello",
  ];
  const subject = subjects[step];

  const intros: string[][] = [
    [
      "Ciao!",
      "",
      "Hai lasciato alcuni articoli nel carrello. Non perderli!",
      "",
      "🎁 PRENDI 3 PAGA 2 - Offerta ancora valida!",
    ],
    [
      "Ciao, ti scriviamo di nuovo perché il tuo carrello è ancora lì,",
      "ma le taglie più richieste vanno via in fretta.",
      "",
      "Completa ora il tuo ordine prima che qualcuno ti soffi i tuoi pezzi.",
    ],
    [
      "Ultima chiamata per il tuo carrello 2TSKits.",
      "",
      discountCode
        ? `Ecco un extra solo per te: usa il codice ${discountCode} in cassa su Shopify per un -10% supplementare.`
        : "Ecco un extra solo per te: un -10% supplementare sul tuo carrello.",
      "",
      "Dopo questa email il carrello verrà archiviato e il codice scadrà.",
    ],
  ];

  const outros: string[][] = [
    [
      "✅ Pagamento sicuro",
      "✅ Reso gratuito 15 giorni",
      "✅ Spedizione veloce",
      "",
      "A presto,",
      "Il team 2TSKits",
      "",
      "P.S. Questa offerta è valida per poco tempo. Non perderla!",
    ],
    [
      "✅ Pagamento sicuro su Shopify",
      "✅ Reso gratuito 15 giorni",
      "✅ Spedizione veloce in tutta Italia",
      "",
      "A presto,",
      "Il team 2TSKits",
    ],
    [
      discountCode
        ? `Come usarlo: apri il link qui sotto, inserisci ${discountCode} nel campo "Codice sconto" su Shopify e completa il pagamento.`
        : "Come usarlo: apri il link qui sotto e completa il pagamento su Shopify.",
      "",
      "✅ Pagamento sicuro su Shopify",
      "✅ Reso gratuito 15 giorni",
      "",
      "Il team 2TSKits",
    ],
  ];

  const introTitles = [
    "Hai dimenticato qualcosa nel carrello? 🛒",
    "I tuoi pezzi stanno per andare via ⏳",
    "Ultima chiamata + regalo per te 🎁",
  ];

  const flatIntro = intros[step].join("\n").split("\n").filter(Boolean);
  const flatOutro = outros[step].join("\n").split("\n").filter(Boolean);

  const textContent = [
    ...intros[step],
    "",
    ...itemLines(checkout.cart, checkout.currency),
    "",
    `Totale carrello: ${formatMoney(checkout.total, checkout.currency)}`,
    "",
    `${ctaText}: ${checkout.shopifyCheckoutUrl}`,
    "",
    ...outros[step],
  ];

  const html = recoveryEmailHtml({
    items: templateItems,
    total: Number(checkout.total),
    currency: checkout.currency,
    checkoutUrl: checkout.shopifyCheckoutUrl,
    ctaText,
    introTitle: introTitles[step],
    introLines: flatIntro,
    outroLines: flatOutro,
    discountCode,
    siteUrl,
  });

  await mailer.transporter.sendMail({
    from: mailer.from,
    to: checkout.email,
    subject,
    text: textContent.join("\n"),
    html,
    headers: {
      "X-Recovery-Step": String(emailNumber),
    },
  });
  return true;
}
