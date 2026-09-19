/**
 * GA4 event helper (gtag.js is injected by @next/third-parties GoogleAnalytics).
 * No-op when gtag isn't loaded yet (ad blockers, consent, SSR).
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export type GAItem = {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
};

import { hasMarketingConsent } from "@/lib/consent";

export function trackGAEvent(eventName: string, params?: Record<string, unknown>): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  if (!hasMarketingConsent()) return;
  try {
    window.gtag("event", eventName, params ?? {});
  } catch {
    // analytics must never break shopping
  }
}
