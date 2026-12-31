/**
 * Meta Pixel / Facebook Conversions API
 * Production-ready implementation with client + server-side tracking
 */

import { hasMarketingConsent } from "@/lib/consent";
import { captureEvent } from "@/lib/posthog";
import { trackTikTokEvent } from "@/lib/tiktok-pixel";

const PIXEL_ID = process.env.NEXT_PUBLIC_DOSCAMIS_META_PIXEL_ID;

export function canTrackMeta() {
  return Boolean(PIXEL_ID && hasMarketingConsent());
}

// TypeScript declarations for fbq
declare global {
  interface Window {
    fbq: (
      type: "track" | "trackCustom" | "init",
      eventName: string,
      params?: Record<string, unknown>,
      options?: { eventID?: string } | Record<string, unknown>
    ) => void;
    _fbq: typeof window.fbq;
  }
}

// Event parameters types
export type ViewContentParams = {
  content_ids: string[];
  content_name: string;
  content_type: "product" | "product_group";
  value: number;
  currency: string;
};

export type AddToCartParams = {
  content_ids: string[];
  content_name: string;
  content_type: "product" | "product_group";
  value: number;
  currency: string;
  quantity?: number;
};

// Generate unique event ID for deduplication between client & server
export function generateEventId(): string {
  return `${Date.now()}.${Math.random().toString(36).slice(2, 11)}`;
}

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}

function writeCookie(name: string, value: string, days: number): void {
  const host = window.location.hostname;
  // Share across apex + www like fbevents.js does; host-only on localhost/IPs.
  const domain = host.includes(".") && !/^[\d.]+$/.test(host)
    ? `; domain=.${host.replace(/^www\./, "")}`
    : "";
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax${domain}`;
}

const EXTERNAL_ID_COOKIE = "_2ts_eid";

/**
 * Make sure _fbp, _fbc and our anonymous external_id exist BEFORE the first
 * event fires. fbevents.js loads async and only creates _fbp/_fbc once it
 * runs, so without this the first server PageView (the ad landing hit) goes
 * out with no fbp/fbc. fbevents.js reuses existing cookies, so both sides
 * end up with the same values — which is what Meta matches on.
 */
export function ensureMetaCookies(): void {
  if (!canTrackMeta()) return;
  const now = Date.now();

  if (!readCookie("_fbp")) {
    const rand = Math.floor(Math.random() * 1e10);
    writeCookie("_fbp", `fb.1.${now}.${rand}`, 90);
  }

  const fbclid = new URLSearchParams(window.location.search).get("fbclid");
  if (fbclid) {
    const current = readCookie("_fbc");
    if (!current || !current.endsWith(`.${fbclid}`)) {
      writeCookie("_fbc", `fb.1.${now}.${fbclid}`, 90);
    }
  }

  if (!readCookie(EXTERNAL_ID_COOKIE)) {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${now}${Math.random().toString(36).slice(2)}`;
    writeCookie(EXTERNAL_ID_COOKIE, id, 365);
  }
}

// Get Meta cookies for server-side tracking
export function getMetaCookies(): {
  fbc?: string;
  fbp?: string;
  external_id?: string;
} {
  if (!canTrackMeta()) return {};
  return {
    fbc: readCookie("_fbc"),
    fbp: readCookie("_fbp"),
    external_id: readCookie(EXTERNAL_ID_COOKIE),
  };
}

// Check if pixel is loaded
function isPixelReady(): boolean {
  return canTrackMeta() && typeof window !== "undefined" && typeof window.fbq === "function";
}

/**
 * Install the Meta base code (fbq stub + fbevents.js) and init the pixel.
 * Runs synchronously so events fired right after mount queue on the stub
 * instead of being dropped while the script loads. Idempotent.
 */
export function loadPixel(): void {
  if (!PIXEL_ID || !canTrackMeta()) return;
  if (typeof window.fbq === "function") return;

  ensureMetaCookies();

  type FbqStub = ((...args: unknown[]) => void) & {
    callMethod?: (...args: unknown[]) => void;
    queue: unknown[];
    push: unknown;
    loaded: boolean;
    version: string;
    disablePushState?: boolean;
    allowDuplicatePageViews?: boolean;
  };
  const stub = function (...args: unknown[]) {
    if (stub.callMethod) stub.callMethod(...args);
    else stub.queue.push(args);
  } as FbqStub;
  stub.queue = [];
  stub.push = stub;
  stub.loaded = true;
  stub.version = "2.0";
  // On client-side navigation fbevents.js fires its own PageView (no eventID)
  // and then drops ours for the same URL as a duplicate, so CAPI PageViews
  // never pair up. Turn that off; MetaPixelProvider tracks every route change.
  stub.disablePushState = true;
  stub.allowDuplicatePageViews = true;
  window.fbq = stub as unknown as Window["fbq"];
  window._fbq = window.fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  // external_id is hashed by the pixel; the server sends the same SHA-256,
  // giving Meta a second key to pair pixel and CAPI events per visitor.
  const externalId = readCookie(EXTERNAL_ID_COOKIE);
  // Stop the pixel from inferring events (e.g. AddToCart from "Aggiungi al
  // carrello" clicks) on its own. Those go out pixel-only with no eventID, so
  // CAPI can't cover or dedupe them. Every real event is tracked explicitly.
  (window.fbq as (...args: unknown[]) => void)("set", "autoConfig", false, PIXEL_ID);
  window.fbq("init", PIXEL_ID, externalId ? { external_id: externalId } : undefined);
}


// Track PageView
export function trackPageView(eventId?: string): void {
  if (!isPixelReady()) return;
  window.fbq("track", "PageView", {}, eventId ? { eventID: eventId } : undefined);
}

// Track ViewContent (product page)
export function trackViewContent(params: ViewContentParams, eventId?: string): void {
  if (!isPixelReady()) return;
  window.fbq("track", "ViewContent", params, eventId ? { eventID: eventId } : undefined);
}

// Track AddToCart
export function trackAddToCart(params: AddToCartParams, eventId?: string): void {
  if (!isPixelReady()) return;
  window.fbq("track", "AddToCart", params, eventId ? { eventID: eventId } : undefined);
}

/**
 * Send event to server-side Conversions API
 * This ensures tracking even with ad blockers
 */
export async function sendServerEvent(
  eventName: "PageView" | "ViewContent" | "AddToCart" | "Lead",
  eventId: string,
  customData?: Record<string, unknown>
): Promise<void> {
  if (!canTrackMeta()) return;
  try {
    ensureMetaCookies();
    const { fbc, fbp, external_id } = getMetaCookies();

    await fetch("/api/meta-conversions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_name: eventName,
        event_id: eventId,
        event_source_url: window.location.href,
        fbc,
        fbp,
        external_id,
        custom_data: customData,
      }),
      // Don't wait for response, fire and forget
      keepalive: true,
    });
  } catch {
    // Silent fail - client-side tracking is backup
  }
}

/**
 * Combined tracking: fires both client-side pixel and server-side API
 * Uses same eventId for deduplication
 */
export function trackEvent(
  eventName: "ViewContent" | "AddToCart",
  params: ViewContentParams | AddToCartParams
): void {
  if (!hasMarketingConsent()) return;
  const eventId = generateEventId();

  sendEvent(eventName, params, eventId);
  trackTikTokEvent(eventName, params, eventId);

  // Mirror to PostHog for funnels (product viewed → added to cart → checkout)
  const addToCart = params as AddToCartParams;
  captureEvent(
    eventName === "ViewContent" ? "product_viewed" : "product_added_to_cart",
    {
      product_id: params.content_ids[0],
      product_name: params.content_name,
      price: params.value,
      currency: params.currency,
      ...(addToCart.quantity ? { quantity: addToCart.quantity } : {}),
    }
  );
}

function sendEvent(
  eventName: "ViewContent" | "AddToCart",
  params: ViewContentParams | AddToCartParams,
  eventId: string
): void {
  // MetaPixelProvider sits in a Suspense boundary and can hydrate after the
  // product page, so make sure the pixel exists before this event fires —
  // otherwise the pixel copy is dropped and only the CAPI copy goes out.
  loadPixel();

  // Client-side
  if (eventName === "ViewContent") {
    trackViewContent(params as ViewContentParams, eventId);
  } else {
    trackAddToCart(params as AddToCartParams, eventId);
  }

  // Server-side (async, non-blocking)
  sendServerEvent(eventName, eventId, params);
}

export { PIXEL_ID };
