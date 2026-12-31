import { hasMarketingConsent } from "./consent";

/**
 * Sale-origin attribution (first-touch, 30-day persistence).
 * Captures utm_* / click IDs / referrer once, stores in localStorage + cookie,
 * then checkout sends it with the order so admin can report per source.
 */

export type Attribution = {
  source: string;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmTerm?: string | null;
  utmContent?: string | null;
  referrer?: string | null;
  landingPage?: string | null;
};

const STORAGE_KEY = "2ts_attribution";
const COOKIE_KEY = "2ts_attribution";
const TTL_DAYS = 30;

function normalizeSource(input: {
  utmSource?: string | null;
  referrer?: string | null;
  fbclid?: string | null;
  gclid?: string | null;
  gbraid?: string | null;
  wbraid?: string | null;
  ttclid?: string | null;
  msclkid?: string | null;
}): string {
  const utm = (input.utmSource ?? "").toLowerCase().trim();
  const ref = (input.referrer ?? "").toLowerCase();

  const has = (...needles: string[]) => needles.some((n) => utm.includes(n) || ref.includes(n));

  // Paid / social click IDs win even without utm
  if (input.fbclid) return utm.includes("insta") ? "instagram" : "facebook";
  if (input.ttclid || has("tiktok")) return "tiktok";
  if (input.gclid || input.gbraid || input.wbraid) return "google";
  if (input.msclkid || has("bing.com")) return "bing";

  // Explicit utm_source aliases
  if (utm) {
    if (["fb", "facebook"].includes(utm)) return "facebook";
    if (["ig", "instagram"].includes(utm)) return "instagram";
    if (["chatgpt", "gpt", "openai"].includes(utm)) return "chatgpt";
    if (["claude", "anthropic"].includes(utm)) return "claude";
    if (["yt", "youtube"].includes(utm)) return "youtube";
    return utm; // google, tiktok, newsletter, influencer name, etc.
  }

  // Referrer-based detection (AI + search + social)
  if (!ref) return "direct";
  if (ref.includes("chatgpt.com") || ref.includes("chat.openai.com") || ref.includes("openai.com")) return "chatgpt";
  if (ref.includes("claude.ai") || ref.includes("anthropic.com")) return "claude";
  if (ref.includes("perplexity.ai")) return "perplexity";
  if (ref.includes("gemini.google.com") || ref.includes("bard.google.com")) return "gemini";
  if (ref.includes("copilot.microsoft.com") || ref.includes("bing.com/chat")) return "copilot";
  if (ref.includes("l.facebook.com") || ref.includes("facebook.com")) return "facebook";
  if (ref.includes("instagram.com")) return "instagram";
  if (ref.includes("tiktok.com")) return "tiktok";
  if (ref.includes("youtube.com") || ref.includes("youtu.be")) return "youtube";
  if (ref.includes("google.")) return "google";
  if (ref.includes("pinterest.")) return "pinterest";
  if (ref.includes("snapchat.com")) return "snapchat";
  if (ref.includes("linkedin.com")) return "linkedin";
  if (ref.includes("x.com") || ref.includes("twitter.com")) return "x";

  try {
    const host = new URL(ref).hostname.replace(/^www\./, "");
    return host || "referral";
  } catch {
    return "referral";
  }
}

function readStored(): (Attribution & { exp?: number }) | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Attribution & { exp?: number };
    if (parsed.exp && parsed.exp < Date.now()) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function persist(data: Attribution) {
  if (typeof window === "undefined") return;
  try {
    const payload = JSON.stringify({ ...data, exp: Date.now() + TTL_DAYS * 86400_000 });
    window.localStorage.setItem(STORAGE_KEY, payload);
    document.cookie = `${COOKIE_KEY}=${encodeURIComponent(payload)}; max-age=${TTL_DAYS * 86400}; path=/; SameSite=Lax`;
  } catch {
    // storage unavailable — checkout will still send in-memory values
  }
}

export function captureAttribution(): Attribution {
  if (typeof window === "undefined" || !hasMarketingConsent()) return { source: "direct" };
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get("utm_source");
  const utmMedium = params.get("utm_medium");
  const utmCampaign = params.get("utm_campaign");
  const utmTerm = params.get("utm_term");
  const utmContent = params.get("utm_content");
  const fbclid = params.get("fbclid");
  const gclid = params.get("gclid");
  const gbraid = params.get("gbraid");
  const wbraid = params.get("wbraid");
  const ttclid = params.get("ttclid");
  const msclkid = params.get("msclkid");

  const hasNewSignal = Boolean(utmSource || fbclid || gclid || gbraid || wbraid || ttclid || msclkid);

  // First-touch: keep existing attribution unless a fresh campaign/click arrives
  const stored = readStored();
  if (stored && !hasNewSignal) return stored;

  const referrer = document.referrer || null;
  const attribution: Attribution = {
    source: normalizeSource({ utmSource, referrer, fbclid, gclid, gbraid, wbraid, ttclid, msclkid }),
    utmSource: utmSource?.slice(0, 100) ?? stored?.utmSource ?? null,
    utmMedium: utmMedium?.slice(0, 100) ?? stored?.utmMedium ?? null,
    utmCampaign: utmCampaign?.slice(0, 200) ?? stored?.utmCampaign ?? null,
    utmTerm: utmTerm?.slice(0, 200) ?? stored?.utmTerm ?? null,
    utmContent: utmContent?.slice(0, 200) ?? stored?.utmContent ?? null,
    referrer: referrer?.slice(0, 2000) ?? stored?.referrer ?? null,
    // Keep the very first landing page seen
    landingPage: stored?.landingPage ?? window.location.href.slice(0, 2000),
  };
  persist(attribution);
  return attribution;
}

export function getAttribution(): Attribution {
  if (typeof window === "undefined" || !hasMarketingConsent()) return { source: "direct" };
  return readStored() ?? captureAttribution();
}
