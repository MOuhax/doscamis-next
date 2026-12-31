import { createHash } from "crypto";

const API_VERSION = "v25.0";

/** Hidden Shopify checkout attributes that carry Meta IDs to the webhook. */
export const META_CHECKOUT_ATTRIBUTES = {
  fbc: "_meta_fbc",
  fbp: "_meta_fbp",
  externalId: "_meta_eid",
  userAgent: "_meta_ua",
} as const;

export const sha256 = (value: string) =>
  createHash("sha256").update(value.trim().toLowerCase()).digest("hex");

const hashIf = (value: string | null | undefined) =>
  value && value.trim() ? sha256(value) : undefined;

export type MetaServerEvent = {
  event_name: string;
  event_time: number;
  event_id: string;
  event_source_url?: string;
  action_source: "website";
  user_data: Record<string, string | undefined>;
  custom_data?: Record<string, unknown>;
};

export async function sendMetaServerEvents(events: MetaServerEvent[]) {
  const pixelId = process.env.NEXT_PUBLIC_DOSCAMIS_META_PIXEL_ID;
  const token = process.env.DOSCAMIS_META_CONVERSIONS_API_TOKEN;
  if (!pixelId || !token) throw new Error("Meta Conversions API is not configured.");

  const response = await fetch(`https://graph.facebook.com/${API_VERSION}/${pixelId}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      data: events,
      access_token: token,
      ...(process.env.DOSCAMIS_META_TEST_EVENT_CODE && { test_event_code: process.env.DOSCAMIS_META_TEST_EVENT_CODE }),
    }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(`Meta CAPI ${response.status}: ${JSON.stringify(result)}`);
  return result as { events_received?: number; fbtrace_id?: string };
}

/**
 * Hashed customer fields for CAPI, normalized the way Meta expects
 * (lowercase, no spaces; phone digits only; 2-letter country).
 */
export function buildHashedUserData(input: {
  email?: string | null;
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  city?: string | null;
  postcode?: string | null;
  country?: string | null;
  externalId?: string | null;
}) {
  const phoneDigits = input.phone?.replace(/\D/g, "").replace(/^00/, "");
  const country = input.country?.trim().length === 2 ? input.country : undefined;
  return {
    em: hashIf(input.email),
    ph: hashIf(phoneDigits),
    fn: hashIf(input.firstName),
    ln: hashIf(input.lastName),
    ct: hashIf(input.city?.replace(/\s+/g, "")),
    zp: hashIf(input.postcode?.replace(/\s+/g, "")),
    country: hashIf(country),
    external_id: hashIf(input.externalId),
  };
}
