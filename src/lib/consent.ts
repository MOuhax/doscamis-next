/**
 * Cookie consent state (ePrivacy/GDPR, Italy).
 * Google analytics fire only after explicit acceptance; Meta Pixel always runs.
 */

export const CONSENT_KEY = "2tskits_cookie_consent";
export const CONSENT_EVENT = "2tskits:consent-changed";

export type ConsentStatus = "accepted" | "rejected";

export function getConsentStatus(): ConsentStatus | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (raw === "accepted" || raw === "rejected") return raw;
    return null;
  } catch {
    return null;
  }
}

export function hasMarketingConsent(): boolean {
  return getConsentStatus() === "accepted";
}

export function setConsentStatus(status: ConsentStatus): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_KEY, status);
  } catch {
    // storage unavailable — still notify so analytics stay off
  }
  window.dispatchEvent(
    new CustomEvent<ConsentStatus>(CONSENT_EVENT, { detail: status })
  );
}
