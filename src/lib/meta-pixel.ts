/**
 * Meta Pixel / Facebook Conversions API
 * Production-ready implementation with client + server-side tracking
 */

// Pixel ID from environment
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

// TypeScript declarations for fbq
declare global {
  interface Window {
    fbq: (
      type: "track" | "trackCustom" | "init",
      eventName: string,
      params?: Record<string, unknown>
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

import { hasMarketingConsent } from "@/lib/consent";

// Check if pixel is loaded
function isPixelReady(): boolean {
  if (!hasMarketingConsent()) return false;
  return typeof window !== "undefined" && typeof window.fbq === "function";
}

// Track PageView
export function trackPageView(): void {
  if (!isPixelReady()) return;
  window.fbq("track", "PageView");
}

// Track ViewContent (product page)
export function trackViewContent(params: ViewContentParams, eventId?: string): void {
  if (!isPixelReady()) return;
  window.fbq("track", "ViewContent", {
    ...params,
    ...(eventId && { eventID: eventId }),
  });
}

// Track AddToCart
export function trackAddToCart(params: AddToCartParams, eventId?: string): void {
  if (!isPixelReady()) return;
  window.fbq("track", "AddToCart", {
    ...params,
    ...(eventId && { eventID: eventId }),
  });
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
