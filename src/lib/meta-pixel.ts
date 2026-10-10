/**
 * Meta Pixel / Facebook Conversions API
 * Production-ready implementation with client + server-side tracking
 */

// Pixel ID is public (it ships in page source), so fall back to the real ID
// if the env var is missing at build time — otherwise tracking silently dies.
export const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID || "2108880830025920";
const PIXEL_ID = META_PIXEL_ID;

// TypeScript declarations for fbq
declare global {
  interface Window {
    fbq: (
      type: "track" | "trackCustom" | "init",
      eventName: string,
      params?: Record<string, unknown>,
      options?: { eventID?: string }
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

// Get Meta cookies for server-side tracking
export function getMetaCookies(): { fbc?: string; fbp?: string } {
  if (typeof document === "undefined") return {};

  const cookies = document.cookie.split("; ").reduce((acc, cookie) => {
    const [key, value] = cookie.split("=");
    acc[key] = value;
    return acc;
  }, {} as Record<string, string>);

  return {
    fbc: cookies._fbc,
    fbp: cookies._fbp,
  };
}

import { getConsentStatus, hasMarketingConsent } from "@/lib/consent";

// Check if pixel is loaded
function isPixelReady(): boolean {
  if (!hasMarketingConsent()) return false;
  return typeof window !== "undefined" && typeof window.fbq === "function";
}

/**
 * Install the Meta base code (fbq stub + fbevents.js) and init the pixel.
 * Runs synchronously so events fired right after consent queue on the stub
 * instead of being dropped while the script loads. Idempotent.
 */
export function loadPixel(): void {
  if (typeof window === "undefined" || !PIXEL_ID || !hasMarketingConsent()) return;
  if (typeof window.fbq === "function") return;

  type FbqStub = ((...args: unknown[]) => void) & {
    callMethod?: (...args: unknown[]) => void;
    queue: unknown[];
    push: unknown;
    loaded: boolean;
    version: string;
  };
  const stub = function (...args: unknown[]) {
    if (stub.callMethod) stub.callMethod(...args);
    else stub.queue.push(args);
  } as FbqStub;
  stub.queue = [];
  stub.push = stub;
  stub.loaded = true;
  stub.version = "2.0";
  window.fbq = stub as unknown as Window["fbq"];
  window._fbq = window.fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);

  window.fbq("init", PIXEL_ID);
}

// Events fired before the visitor answers the cookie banner (e.g. ViewContent
// on an ad landing page) wait here and are sent once they tap "Accetta".
type PendingEvent = {
  eventName: "ViewContent" | "AddToCart";
  params: ViewContentParams | AddToCartParams;
  eventId: string;
};
let pendingEvents: PendingEvent[] = [];

export function flushPendingEvents(): void {
  if (!isPixelReady()) return;
  const events = pendingEvents;
  pendingEvents = [];
  for (const e of events) sendEvent(e.eventName, e.params, e.eventId);
}

export function clearPendingEvents(): void {
  pendingEvents = [];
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
  eventName: "PageView" | "ViewContent" | "AddToCart",
  eventId: string,
  customData?: Record<string, unknown>
): Promise<void> {
  if (!hasMarketingConsent()) return;
  try {
    const { fbc, fbp } = getMetaCookies();

    await fetch("/api/meta-conversions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_name: eventName,
        event_id: eventId,
        event_source_url: window.location.href,
        fbc,
        fbp,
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
  const eventId = generateEventId();

  // Visitor hasn't answered the cookie banner yet: hold the event
  if (getConsentStatus() === null) {
    pendingEvents.push({ eventName, params, eventId });
    return;
  }

  sendEvent(eventName, params, eventId);
}

function sendEvent(
  eventName: "ViewContent" | "AddToCart",
  params: ViewContentParams | AddToCartParams,
  eventId: string
): void {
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
