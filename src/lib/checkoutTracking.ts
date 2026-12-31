import { getAttribution } from "./attribution";
import { hasMarketingConsent } from "./consent";
import { canTrackMeta, getMetaCookies } from "./meta-pixel";

// Read the current choice at submission, not when the page first mounted.
export function checkoutTracking() {
  if (!hasMarketingConsent()) return {};
  try {
    return {
      marketingConsent: true,
      attribution: getAttribution(),
      ...(canTrackMeta() ? { meta: getMetaCookies() } : {}),
    };
  } catch {
    // Unavailable storage or a malformed tracking cookie must not block payment.
    return {};
  }
}
