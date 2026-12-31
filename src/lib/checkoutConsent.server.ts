import type { NextRequest } from "next/server";
import { CONSENT_KEY } from "./consent";

export function checkoutHasConsent(request: NextRequest, body: Record<string, unknown>) {
  return body.marketingConsent === true
    && request.cookies.get(CONSENT_KEY)?.value === "accepted"
    && request.headers.get("origin") === request.nextUrl.origin;
}

// Keep the receipt on the local order only. Never trust a field supplied
// by a browser, payment provider or note attribute as the stored decision.
const receiptKey = "_doscamisMarketingV1";

export function purchaseReceipt() {
  const pixel = process.env.NEXT_PUBLIC_DOSCAMIS_META_PIXEL_ID;
  if (!pixel || !process.env.DOSCAMIS_META_CONVERSIONS_API_TOKEN) return null;
  return { [receiptKey]: { accepted: true, recordedAt: new Date().toISOString(), pixel } };
}

function storedReceipt(stored: unknown) {
  if (!stored || typeof stored !== "object" || !(receiptKey in stored)) return;
  const receipt = stored[receiptKey];
  if (!receipt || typeof receipt !== "object"
    || !("accepted" in receipt) || receipt.accepted !== true
    || !("pixel" in receipt) || typeof receipt.pixel !== "string" || !receipt.pixel
    || !("recordedAt" in receipt) || typeof receipt.recordedAt !== "string") return;
  return { accepted: true, recordedAt: receipt.recordedAt, pixel: receipt.pixel };
}

// An unpaid notification can precede a paid one. Preserve the local choice
// across both updates and discard any incoming value under the reserved key.
export function withLocalReceipt(payload: object, stored: unknown) {
  const result: Record<string, unknown> = { ...payload };
  delete result[receiptKey];
  const receipt = storedReceipt(stored);
  if (receipt) result[receiptKey] = receipt;
  return result;
}

export function canSendPurchase(stored: unknown) {
  const receipt = storedReceipt(stored);
  return Boolean(receipt && receipt.pixel === process.env.NEXT_PUBLIC_DOSCAMIS_META_PIXEL_ID
    && process.env.DOSCAMIS_META_CONVERSIONS_API_TOKEN);
}
