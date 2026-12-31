import { hasMarketingConsent } from "@/lib/consent";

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

// ConsentAnalytics loads one Google integration. Queue its configuration
// before the first product view even if child effects run before the layout.
export const gaId = process.env.NEXT_PUBLIC_DOSCAMIS_GA_ID;
export const gtmId = process.env.NEXT_PUBLIC_DOSCAMIS_GTM_ID;
let ready = false;

export function prepareGoogleTracking() {
  if (ready || !hasMarketingConsent() || (!gaId && !gtmId)) return;
  const queue = window.dataLayer ??= [];
  window.gtag ??= function () { queue.push(arguments); };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "granted",
    ad_user_data: "granted",
    ad_personalization: "granted",
  });
  if (gaId) {
    window.gtag("js", new Date());
    window.gtag("config", gaId);
  }
  ready = true;
}

export function trackGAEvent(eventName: string, params?: Record<string, unknown>): void {
  if (!hasMarketingConsent()) return;
  try {
    prepareGoogleTracking();
    if (gaId) window.gtag?.("event", eventName, params ?? {});
    else if (gtmId) {
      window.dataLayer?.push({ ecommerce: null });
      window.dataLayer?.push({ event: eventName, ecommerce: params ?? {} });
    }
  } catch {
    // Analytics must never break shopping.
  }
}
