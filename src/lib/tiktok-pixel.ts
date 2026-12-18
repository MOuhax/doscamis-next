/**
 * TikTok Pixel (client-side only).
 * Mirrors the Meta Pixel setup: runs for every visitor, PageView on each
 * route change, ViewContent / AddToCart / Lead fired alongside Meta events.
 */

// Pixel ID is public (it ships in page source), so fall back to the real ID
// if the env var is missing at build time.
export const TIKTOK_PIXEL_ID =
  process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || "DCINSKJC77U9NA0NGTQG";

type Ttq = {
  page: () => void;
  track: (
    event: string,
    params?: Record<string, unknown>,
    options?: { event_id?: string }
  ) => void;
  load: (id: string, options?: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    ttq?: Ttq;
    TiktokAnalyticsObject?: string;
  }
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
  if (typeof window === "undefined" || !TIKTOK_PIXEL_ID) return;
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
}

export function trackTikTokPageView(): void {
  loadTikTokPixel();
  window.ttq?.page();
}

/** ViewContent / AddToCart in TikTok's `contents` format. */
export function trackTikTokEvent(
  eventName: "ViewContent" | "AddToCart",
  params: ContentParams,
  eventId?: string
): void {
  loadTikTokPixel();
  // `value` is already the line total (unit price × quantity).
  const quantity = params.quantity ?? 1;
  window.ttq?.track(
    eventName,
    {
      contents: params.content_ids.map((id) => ({
        content_id: id,
        content_type: "product",
        content_name: params.content_name,
        quantity,
        price: Math.round((params.value / quantity) * 100) / 100,
      })),
      value: params.value,
      currency: params.currency,
    },
    eventId ? { event_id: eventId } : undefined
  );
}

export function trackTikTokLead(
  params: { value: number; currency: string },
  eventId?: string
): void {
  loadTikTokPixel();
  window.ttq?.track("Lead", params, eventId ? { event_id: eventId } : undefined);
}
