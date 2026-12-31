// A first-party preference cookie lets the storefront event APIs enforce the
// same decision as the browser. Never reuse the parent store's permission.
export const CONSENT_KEY = "doscamis_consent_v1";
export const CONSENT_EVENT = "doscamis:consent-changed";
export const OPEN_CONSENT_EVENT = "doscamis:open-consent";
export type ConsentStatus = "accepted" | "rejected";

export function getConsentStatus(): ConsentStatus | null {
  if (typeof document === "undefined") return null;
  try {
    const value = document.cookie.split(/;\s*/).find(c => c.startsWith(CONSENT_KEY + "="))?.split("=")[1];
    return value === "accepted" || value === "rejected" ? value : null;
  } catch {
    return null;
  }
}

export function hasMarketingConsent(): boolean {
  return getConsentStatus() === "accepted";
}

function clearTracking() {
  const domain = window.location.hostname.replace(/^www\./, "");
  try {
    window.localStorage.removeItem("2ts_attribution");
    for (const key of Object.keys(window.localStorage)) {
      if (/^ph_.*_posthog/.test(key)) window.localStorage.removeItem(key);
    }
  } catch { /* Storage blocked. */ }
  for (const cookie of document.cookie.split(/;\s*/)) {
    const name = cookie.split("=")[0];
    if (!/^(?:_fb[cp]|_2ts_(?:eid|ttclid)|_ttp|_tt_enable_cookie|ttcsid(?:_.*)?|_ga(?:_.*)?|_gid|_gcl_.*|2ts_attribution|ph_.*_posthog.*)$/.test(name)) continue;
    const expired = name + "=; Path=/; Max-Age=0";
    document.cookie = expired;
    document.cookie = expired + "; Domain=" + domain;
  }
}

export function setConsentStatus(status: ConsentStatus): void {
  const previous = getConsentStatus();
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  try {
    document.cookie = CONSENT_KEY + "=" + status + "; Path=/; Max-Age=15552000; SameSite=Lax" + secure;
  } catch { /* Blocked cookies must never activate tracking. */ }
  const decision = getConsentStatus() === status ? status : "rejected";
  window.dispatchEvent(new CustomEvent<ConsentStatus>(CONSENT_EVENT, { detail: decision }));
  if (decision === "rejected") {
    try { clearTracking(); } catch { /* Storage blocked. */ }
    // Removing React providers alone cannot unload an already running SDK.
    if (previous === "accepted") window.location.reload();
  }
}

// Count a landing view once, including when the visitor opts in on that page.
// Never queue clicks or views from a previous page while consent was absent.
export function onConsentedView(send: () => void) {
  let sent = false;
  const run = () => {
    if (!sent && hasMarketingConsent()) {
      sent = true;
      send();
    }
  };
  window.addEventListener(CONSENT_EVENT, run);
  run();
  return () => window.removeEventListener(CONSENT_EVENT, run);
}
