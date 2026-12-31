/**
 * TikTok Pixel + Events API.
 * Mirrors the Meta Pixel setup: runs after consent, PageView on each
 * route change, ViewContent / AddToCart / Lead fired alongside Meta events.
 * Each event also goes to /api/tiktok-events with the same event_id so
 * TikTok deduplicates the browser and server copies.
 */

import { hasMarketingConsent } from "@/lib/consent";

export const TIKTOK_PIXEL_ID = process.env.NEXT_PUBLIC_DOSCAMIS_TIKTOK_PIXEL_ID;
const canTrack = () => Boolean(TIKTOK_PIXEL_ID && hasMarketingConsent());

type Ttq = {
  page: () => void;
  track: (
    event: string,
    params?: Record<string, unknown>,
    options?: { event_id?: string }
  ) => void;
  load: (id: string, options?: Record<string, unknown>) => void;
  identify: (params: Record<string, string>) => void;
};

declare global {
  interface Window {
    ttq?: Ttq;
    TiktokAnalyticsObject?: string;
  }
}

const TTCLID_COOKIE = "_2ts_ttclid";
const EXTERNAL_ID_COOKIE = "_2ts_eid"; // set by ensureMetaCookies()

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}

/** Keep the ad click ID from the landing URL for later events (7 days). */
function storeClickId(): void {
  const ttclid = new URLSearchParams(window.location.search).get("ttclid");
  if (!ttclid) return;
  const host = window.location.hostname;
  const domain = host.includes(".") && !/^[\d.]+$/.test(host)
    ? `; domain=.${host.replace(/^www\./, "")}`
    : "";
  document.cookie = `${TTCLID_COOKIE}=${encodeURIComponent(ttclid)}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax${domain}`;
}

type ContentParams = {
  content_ids: string[];
  content_name: string;
  value: number;
  currency: string;
  quantity?: number;
};

/**
 * Install TikTok's base code (ttq stub + events.js). Synchronous so events
 * fired right after mount queue on the stub instead of being dropped.
 * Idempotent. Adapted from the official snippet.
 */
export function loadTikTokPixel(): void {
  if (!TIKTOK_PIXEL_ID || !canTrack()) return;
  if (window.ttq) return;

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const w = window as any;
  const t = "ttq";
  w.TiktokAnalyticsObject = t;
  const ttq = (w[t] = w[t] || []);
  ttq.methods = [
    "page", "track", "identify", "instances", "debug", "on", "off", "once",
    "ready", "alias", "group", "enableCookie", "disableCookie",
    "holdConsent", "revokeConsent", "grantConsent",
  ];
  ttq.setAndDefer = function (target: any, method: string) {
    target[method] = function (...args: unknown[]) {
      target.push([method, ...args]);
    };
  };
  for (const m of ttq.methods) ttq.setAndDefer(ttq, m);
  ttq.instance = function (id: string) {
    const e = ttq._i[id] || [];
    for (const m of ttq.methods) ttq.setAndDefer(e, m);
    return e;
  };
  ttq.load = function (id: string, opts?: Record<string, unknown>) {
    const src = "https://analytics.tiktok.com/i18n/pixel/events.js";
    ttq._i = ttq._i || {};
    ttq._i[id] = [];
    ttq._i[id]._u = src;
    ttq._t = ttq._t || {};
    ttq._t[id] = +new Date();
    ttq._o = ttq._o || {};
    ttq._o[id] = opts || {};
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.async = true;
    script.src = `${src}?sdkid=${id}&lib=${t}`;
    document.head.appendChild(script);
  };
  /* eslint-enable @typescript-eslint/no-explicit-any */

  ttq.load(TIKTOK_PIXEL_ID);

  storeClickId();
  // Same visitor ID the server sends (hashed), so TikTok can pair events.
  const externalId = readCookie(EXTERNAL_ID_COOKIE);
  if (externalId) (ttq as Ttq).identify({ external_id: externalId });
}

function sendServerEvent(
  event: "ViewContent" | "AddToCart" | "Lead",
  eventId: string,
  properties: Record<string, unknown>,
  email?: string
): void {
  if (!canTrack()) return;
  fetch("/api/tiktok-events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event,
      event_id: eventId,
      url: window.location.href,
      referrer: document.referrer || undefined,
      properties,
      ttp: readCookie("_ttp"),
      ttclid: readCookie(TTCLID_COOKIE),
      external_id: readCookie(EXTERNAL_ID_COOKIE),
      email,
    }),
    keepalive: true,
  }).catch(() => {
    // Silent fail - the pixel copy is the backup
  });
}

export function trackTikTokPageView(): void {
  if (!canTrack()) return;
  loadTikTokPixel();
  window.ttq?.page();
}

/** ViewContent / AddToCart in TikTok's `contents` format (pixel + server). */
export function trackTikTokEvent(
  eventName: "ViewContent" | "AddToCart",
  params: ContentParams,
  eventId: string
): void {
  if (!canTrack()) return;
  loadTikTokPixel();
  // `value` is already the line total (unit price × quantity).
  const quantity = params.quantity ?? 1;
  const properties = {
    contents: params.content_ids.map((id) => ({
      content_id: id,
      content_type: "product",
      content_name: params.content_name,
      quantity,
      price: Math.round((params.value / quantity) * 100) / 100,
    })),
    content_type: "product",
    value: params.value,
    currency: params.currency,
  };
  window.ttq?.track(eventName, properties, { event_id: eventId });
  sendServerEvent(eventName, eventId, properties);
}

export function trackTikTokLead(
  params: { value: number; currency: string; email?: string },
  eventId: string
): void {
  if (!canTrack()) return;
  loadTikTokPixel();
  const { email, ...properties } = params;
  // Pixel hashes the email before sending; the server hashes its copy too.
  if (email) window.ttq?.identify({ email });
  window.ttq?.track("Lead", properties, { event_id: eventId });
  sendServerEvent("Lead", eventId, properties, email);
}
