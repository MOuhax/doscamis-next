export type EmailItem = {
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal?: number;
  size?: string | null;
  color?: string | null;
  customName?: string | null;
  customNumber?: string | null;
  image?: string | null;
  slug?: string | null;
};

const BRAND = {
  charcoal: "#000000",
  ink: "#000000",
  coral: "#f76b6a",
  coralDark: "#e55554",
  bg: "#f4f4f5",
  card: "#ffffff",
  muted: "#6b7280",
  lightMuted: "#9ca3af",
  border: "#e5e7eb",
  lightBg: "#f9fafb",
};

export const LOGO_URL =
  "https://cdn.shopify.com/s/files/1/0789/7484/5181/files/LOGO2TSKITS_1.webp?v=1789775324";

export const SITE_DOMAIN = "2tskitsofficial.com";

export function getSiteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    "https://2tskitsofficial.com";
  const cleaned = raw.trim().replace(/\/$/, "");
  if (!cleaned || /localhost|127\.0\.0\.1|192\.168\.|\.local/i.test(cleaned)) {
    return "https://2tskitsofficial.com";
  }
  return cleaned;
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function toAbsoluteUrl(url: string | null | undefined, siteUrl: string) {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  return `${siteUrl}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export function formatMoney(value: number, currency = "EUR", locale = "it-IT") {
  const safe = Number.isFinite(value) ? value : 0;
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(safe);
  } catch {
    return `${safe.toFixed(2)} ${currency}`;
  }
}

function itemMeta(item: EmailItem) {
  return [item.size && `Taglia ${item.size}`, item.color && `${item.color}`, item.customName && `Nome: ${item.customName}`, item.customNumber && `N° ${item.customNumber}`].filter(Boolean) as string[];
}

function itemImageCell(item: EmailItem, siteUrl: string) {
  const src = toAbsoluteUrl(item.image, siteUrl);
  if (!src) {
    return `<td width="84" valign="top" style="padding:0 14px 0 0;"><div style="width:72px;height:72px;border-radius:10px;background-color:#F3F4F6;color:#9CA3AF;font-size:22px;font-weight:800;text-align:center;line-height:72px;">2TS</div></td>`;
  }
  const productUrl = item.slug ? `${siteUrl}/products/${item.slug}` : null;
  const img = `<img src="${src}" alt="${escapeHtml(item.name)}" width="72" height="72" style="display:block;width:72px;height:72px;object-fit:cover;border-radius:10px;border:1px solid ${BRAND.border};" />`;
  return `<td width="86" valign="top" style="padding:0 14px 0 0;">${productUrl ? `<a href="${productUrl}" style="text-decoration:none;">${img}</a>` : img}</td>`;
}

export function orderItemsHtml(items: EmailItem[], siteUrl: string, currency: string) {
  if (!items.length) return "";
  return items
    .map((item) => {
      const meta = itemMeta(item);
      const lineTotal = item.lineTotal ?? item.unitPrice * item.quantity;
      return `
        <tr>
          <td style="padding:14px 0;border-bottom:1px solid ${BRAND.border};">
            <table width="100%" cellpadding="0" cellspacing="0"><tr>
              ${itemImageCell(item, siteUrl)}
              <td valign="top">
                <p style="margin:0;color:${BRAND.charcoal};font-size:14px;font-weight:700;line-height:1.35;">${escapeHtml(item.name)}</p>
                ${meta.length ? `<p style="margin:5px 0 0 0;color:${BRAND.muted};font-size:12.5px;line-height:1.5;">${meta.map(escapeHtml).join(" &nbsp;•&nbsp; ")}</p>` : ""}
                <p style="margin:6px 0 0 0;color:${BRAND.muted};font-size:12.5px;">Qtà: <strong style="color:${BRAND.charcoal};">${item.quantity}</strong> &nbsp;·&nbsp; ${escapeHtml(formatMoney(item.unitPrice, currency))} cad.</p>
              </td>
              <td valign="top" align="right" style="white-space:nowrap;padding-left:12px;">
                <p style="margin:0;color:${BRAND.charcoal};font-size:14px;font-weight:800;">${escapeHtml(formatMoney(lineTotal, currency))}</p>
              </td>
            </tr></table>
          </td>
        </tr>`;
    })
    .join("");
}

function layout({
  preheader,
  title,
  subtitle,
  body,
  siteUrl,
}: {
  preheader: string;
  title: string;
  subtitle?: string;
  body: string;
  siteUrl: string;
}) {
  const logoUrl = LOGO_URL;
  return `<!DOCTYPE html>
<html lang="it">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background-color:${BRAND.bg};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>
<table width="100%" cellpadding="0" cellspacing="0" style="background-color:${BRAND.bg};padding:28px 14px;">
<tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background-color:${BRAND.card};border-radius:14px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">
<tr><td style="background-color:${BRAND.charcoal};padding:22px 30px;">
<table width="100%" cellpadding="0" cellspacing="0"><tr>
<td align="left"><img src="${logoUrl}" alt="2TSKits" width="50" style="display:block;width:50px;max-width:50px;height:auto;border:0;" /></td>
<td align="right" valign="middle"><span style="display:inline-block;background-color:${BRAND.coral};color:#ffffff;font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;padding:8px 14px;border-radius:999px;">${escapeHtml(title)}</span></td>
</tr></table>
</td></tr>
<tr><td style="padding:30px 30px 8px 30px;">
${subtitle ? `<p style="margin:0 0 18px 0;color:${BRAND.charcoal};font-size:20px;font-weight:800;line-height:1.3;">${subtitle}</p>` : ""}
${body}
</td></tr>
<tr><td style="background-color:${BRAND.lightBg};padding:20px 30px;text-align:center;border-top:1px solid ${BRAND.border};">
<p style="margin:0;color:${BRAND.lightMuted};font-size:12px;line-height:1.7;">Grazie per aver scelto <strong style="color:${BRAND.muted};">2TSKits</strong> — maglie e abbigliamento calcio.<br/>
<a href="${siteUrl}" style="color:${BRAND.coralDark};text-decoration:none;font-weight:700;">${SITE_DOMAIN}</a> &nbsp;·&nbsp; <a href="${siteUrl}/order-tracking" style="color:${BRAND.coralDark};text-decoration:none;font-weight:700;">Traccia ordine</a> &nbsp;·&nbsp; <a href="${siteUrl}/contact" style="color:${BRAND.coralDark};text-decoration:none;font-weight:700;">Contattaci</a></p>
</td></tr>
</table>
<p style="margin:14px 0 0 0;color:${BRAND.lightMuted};font-size:11px;text-align:center;">© ${new Date().getFullYear()} 2TSKits. Tutti i diritti riservati.</p>
</td></tr>
</table>
</body></html>`;
}

function totalsBlock({
  subtotal,
  discount,
  shipping,
  total,
  currency,
}: {
  subtotal?: number | null;
  discount?: number | null;
  shipping?: number | null;
  total: number;
  currency: string;
}) {
  const row = (label: string, value: string, bold = false) => `
    <tr><td style="padding:5px 0;color:${bold ? BRAND.charcoal : BRAND.muted};font-size:${bold ? "16px" : "14px"};font-weight:${bold ? "800" : "400"};">${label}</td>
    <td align="right" style="padding:5px 0;color:${bold ? BRAND.charcoal : BRAND.charcoal};font-size:${bold ? "17px" : "14px"};font-weight:${bold ? "800" : "600"};">${escapeHtml(value)}</td></tr>`;
  return `<table width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px;">
    ${subtotal != null ? row("Subtotale", formatMoney(subtotal, currency)) : ""}
    ${discount != null && discount > 0 ? row("Sconto (3x2 / promo)", `−${formatMoney(discount, currency)}`) : ""}
    ${shipping != null ? row("Spedizione", shipping > 0 ? formatMoney(shipping, currency) : "Gratuita") : ""}
    ${row("Totale", formatMoney(total, currency), true)}
  </table>`;
}

function ctaButton(label: string, url: string) {
  return `<div style="margin:22px 0 6px 0;text-align:center;">
    <a href="${url}" style="display:inline-block;background-color:${BRAND.charcoal};color:#ffffff;padding:14px 30px;font-size:15px;font-weight:800;text-decoration:none;border-radius:0;letter-spacing:0.01em;">${escapeHtml(label)}</a>
  </div>`;
}

function infoColumns(leftTitle: string, leftLines: string[], rightTitle: string, rightLines: string[]) {
  const cell = (title: string, lines: string[]) => `
    <td width="50%" valign="top" style="background-color:${BRAND.lightBg};border:1px solid ${BRAND.border};border-radius:10px;padding:14px 15px;">
      <p style="margin:0 0 8px 0;color:${BRAND.lightMuted};font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;">${escapeHtml(title)}</p>
      ${lines.map((l) => `<p style="margin:0 0 3px 0;color:${BRAND.charcoal};font-size:13.5px;line-height:1.55;">${l}</p>`).join("")}
    </td>`;
  return `<table width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;"><tr>
    ${cell(leftTitle, leftLines)}
    <td width="12"></td>
    ${cell(rightTitle, rightLines)}
  </tr></table>`;
}

export function customerOrderEmailHtml(args: {
  firstName: string;
  orderNumber: string;
  items: EmailItem[];
  subtotal?: number | null;
  discount?: number | null;
  shipping?: number | null;
  total: number;
  currency?: string;
  paymentLabel: string;
  address: string;
  trackingUrl: string;
  siteUrl?: string;
}) {
  const siteUrl = args.siteUrl || getSiteUrl();
  const currency = args.currency || "EUR";
  const body = `
    <p style="margin:0 0 6px 0;color:${BRAND.charcoal};font-size:15px;">Ciao ${escapeHtml(args.firstName || "campione")}, 👋</p>
    <p style="margin:0 0 18px 0;color:${BRAND.muted};font-size:14.5px;line-height:1.65;">Abbiamo ricevuto il tuo ordine <strong style="color:${BRAND.charcoal};">${escapeHtml(args.orderNumber)}</strong>. Ecco i dettagli del tuo ordine:</p>
    <table width="100%" cellpadding="0" cellspacing="0">${orderItemsHtml(args.items, siteUrl, currency)}</table>
    <div style="margin-top:14px;border-top:2px solid ${BRAND.charcoal};padding-top:8px;">${totalsBlock({ subtotal: args.subtotal, discount: args.discount, shipping: args.shipping, total: args.total, currency })}</div>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;"><tr><td valign="top" style="background-color:${BRAND.lightBg};border:1px solid ${BRAND.border};border-radius:10px;padding:14px 15px;">
      <p style="margin:0 0 8px 0;color:${BRAND.lightMuted};font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;">Spedizione</p>
      <p style="margin:0;color:${BRAND.charcoal};font-size:13.5px;line-height:1.55;">${escapeHtml(args.address)}</p>
    </td></tr></table>
    ${ctaButton("Traccia il tuo ordine →", args.trackingUrl)}
  `;
  return layout({ preheader: `Ordine ${args.orderNumber} ricevuto — ${formatMoney(args.total, currency)}`, title: "Ordine ricevuto", subtitle: `Grazie, ${args.firstName || "campione"}! Ordine confermato ✅`, body, siteUrl });
}

export function adminOrderEmailHtml(args: {
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  paymentLabel: string;
  notes?: string | null;
  items: EmailItem[];
  total: number;
  currency?: string;
  adminUrl?: string | null;
}) {
  const siteUrl = getSiteUrl();
  const currency = args.currency || "EUR";
  const body = `
    <p style="margin:0 0 14px 0;color:${BRAND.muted};font-size:14.5px;line-height:1.6;">Nuovo ordine <strong style="color:${BRAND.charcoal};">${escapeHtml(args.orderNumber)}</strong> da <strong style="color:${BRAND.charcoal};">${escapeHtml(args.customerName)}</strong> — ${escapeHtml(formatMoney(args.total, currency))}</p>
    ${infoColumns("Cliente", [`<a href="mailto:${escapeHtml(args.email)}" style="color:${BRAND.coralDark};font-weight:700;text-decoration:none;">${escapeHtml(args.email)}</a>`, escapeHtml(args.phone), escapeHtml(args.address)], "Pagamento / Note", [escapeHtml(args.paymentLabel), escapeHtml(args.notes || "Nessuna nota")])}
    <p style="margin:20px 0 4px 0;color:${BRAND.charcoal};font-size:14px;font-weight:800;">Articoli (${args.items.reduce((n, i) => n + i.quantity, 0)})</p>
    <table width="100%" cellpadding="0" cellspacing="0">${orderItemsHtml(args.items, siteUrl, currency)}</table>
    <div style="margin-top:12px;border-top:2px solid ${BRAND.charcoal};padding-top:8px;">${totalsBlock({ total: args.total, currency })}</div>
    ${args.adminUrl ? ctaButton("Gestisci ordine nel pannello →", args.adminUrl) : ""}
  `;
  return layout({ preheader: `Nuovo ordine ${args.orderNumber} — ${args.customerName}`, title: "Nuovo ordine", subtitle: `💰 ${args.orderNumber} — ${formatMoney(args.total, currency)}`, body, siteUrl });
}

export function statusEmailHtml(args: {
  firstName: string;
  orderNumber?: string | null;
  statusLabel: string;
  trackingUrl: string;
  siteUrl?: string;
  items?: EmailItem[];
  subtotal?: number | null;
  discount?: number | null;
  shipping?: number | null;
  total?: number | null;
  currency?: string;
  address?: string | null;
}) {
  const siteUrl = args.siteUrl || getSiteUrl();
  const currency = args.currency || "EUR";
  const items = args.items ?? [];
  const body = `
    <p style="margin:0 0 6px 0;color:${BRAND.charcoal};font-size:15px;">Ciao ${escapeHtml(args.firstName || "campione")},</p>
    <p style="margin:0 0 16px 0;color:${BRAND.muted};font-size:14.5px;line-height:1.65;">Buone notizie: il tuo ordine ${args.orderNumber ? `<strong style="color:${BRAND.charcoal};">${escapeHtml(args.orderNumber)}</strong> ` : ""}è ora <strong style="color:${BRAND.coralDark};">${escapeHtml(args.statusLabel)}</strong>.</p>
    <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="background-color:${BRAND.lightBg};border:1px dashed ${BRAND.border};border-radius:12px;padding:18px;">
      <p style="margin:0;color:${BRAND.lightMuted};font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;">Stato ordine</p>
      <p style="margin:6px 0 0 0;color:${BRAND.charcoal};font-size:22px;font-weight:800;">${escapeHtml(args.statusLabel)}</p>
      ${args.orderNumber ? `<p style="margin:6px 0 0 0;color:${BRAND.muted};font-size:13px;">${escapeHtml(args.orderNumber)}</p>` : ""}
    </td></tr></table>
    ${items.length ? `
    <p style="margin:22px 0 4px 0;color:${BRAND.charcoal};font-size:14px;font-weight:800;">Il tuo ordine (${items.reduce((n, i) => n + i.quantity, 0)} articoli)</p>
    <table width="100%" cellpadding="0" cellspacing="0">${orderItemsHtml(items, siteUrl, currency)}</table>
    ${args.total != null ? `<div style="margin-top:14px;border-top:2px solid ${BRAND.charcoal};padding-top:8px;">${totalsBlock({ subtotal: args.subtotal, discount: args.discount, shipping: args.shipping, total: args.total, currency })}</div>` : ""}` : ""}
    ${args.address ? `<table width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px;"><tr><td valign="top" style="background-color:${BRAND.lightBg};border:1px solid ${BRAND.border};border-radius:10px;padding:14px 15px;">
      <p style="margin:0 0 8px 0;color:${BRAND.lightMuted};font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;">Spedizione</p>
      <p style="margin:0;color:${BRAND.charcoal};font-size:13.5px;line-height:1.55;">${escapeHtml(args.address)}</p>
    </td></tr></table>` : ""}
    ${ctaButton("Traccia il tuo ordine →", args.trackingUrl)}
  `;
  return layout({ preheader: `Il tuo ordine ${args.orderNumber ? `${args.orderNumber} ` : ""}è ${args.statusLabel}`, title: "Aggiornamento ordine", subtitle: `📦 Ordine ${args.statusLabel}`, body, siteUrl });
}

export function shopifyPaidEmailHtml(args: {
  orderName: string;
  items: EmailItem[];
  total: number;
  currency: string;
  statusUrl?: string | null;
  siteUrl?: string;
}) {
  const siteUrl = args.siteUrl || getSiteUrl();
  const body = `
    <p style="margin:0 0 6px 0;color:${BRAND.charcoal};font-size:15px;">Grazie! 🎉</p>
    <p style="margin:0 0 18px 0;color:${BRAND.muted};font-size:14.5px;line-height:1.65;">Il tuo pagamento per <strong style="color:${BRAND.charcoal};">${escapeHtml(args.orderName)}</strong> è stato confermato. Ti contatteremo quando sarà in viaggio.</p>
    <table width="100%" cellpadding="0" cellspacing="0">${orderItemsHtml(args.items, siteUrl, args.currency)}</table>
    <div style="margin-top:14px;border-top:2px solid ${BRAND.charcoal};padding-top:8px;">${totalsBlock({ total: args.total, currency: args.currency })}</div>
    ${args.statusUrl ? ctaButton("Segui la spedizione su Shopify →", args.statusUrl) : ctaButton("Traccia il tuo ordine →", `${siteUrl}/order-tracking`)}
  `;
  return layout({ preheader: `Pagamento ricevuto per ${args.orderName}`, title: "Pagamento ricevuto", subtitle: "Pagamento confermato ✅", body, siteUrl });
}

export function recoveryEmailHtml(args: {
  items: EmailItem[];
  total: number;
  currency: string;
  checkoutUrl: string;
  ctaText: string;
  introTitle: string;
  introLines: string[];
  outroLines: string[];
  discountCode?: string | null;
  siteUrl?: string;
}) {
  const siteUrl = args.siteUrl || getSiteUrl();
  const body = `
    <p style="margin:0 0 6px 0;color:${BRAND.charcoal};font-size:18px;font-weight:800;">${escapeHtml(args.introTitle)}</p>
    ${args.introLines.map((l) => `<p style="margin:0 0 8px 0;color:${BRAND.muted};font-size:14.5px;line-height:1.65;">${escapeHtml(l)}</p>`).join("")}
    ${args.discountCode ? `<div style="margin:14px 0;text-align:center;background:#FFF7ED;border:1px dashed #FDBA74;border-radius:10px;padding:14px;"><span style="color:#9A3412;font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;">Il tuo codice −10%</span><div style="margin-top:4px;color:${BRAND.charcoal};font-size:24px;font-weight:800;letter-spacing:0.12em;">${escapeHtml(args.discountCode)}</div></div>` : ""}
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">${orderItemsHtml(args.items, siteUrl, args.currency)}</table>
    <div style="margin-top:12px;border-top:2px solid ${BRAND.charcoal};padding-top:8px;">${totalsBlock({ total: args.total, currency: args.currency })}</div>
    ${ctaButton(`${args.ctaText} →`, args.checkoutUrl)}
    ${args.outroLines.map((l) => `<p style="margin:0 0 6px 0;color:${BRAND.muted};font-size:13.5px;line-height:1.6;text-align:center;">${escapeHtml(l)}</p>`).join("")}
  `;
  return layout({ preheader: `${args.introTitle} — completa il tuo ordine`, title: "Il tuo carrello", subtitle: "Non perdere le tue maglie 👕", body, siteUrl });
}
