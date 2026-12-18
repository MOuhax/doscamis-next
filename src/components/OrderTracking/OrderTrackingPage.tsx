"use client";
import { useLocale } from "use-intl";
import { Link, useCopy } from "@/i18n/client";

export default function OrderTrackingPage() {
  const copy = useCopy();
  const trackingUrl = `https://t.17track.net/${useLocale()}#nums=`;
  function track(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const trackingNumber = String(form.get("trackingNumber") ?? "").replace(/\s+/g, "").toUpperCase();
    if (!trackingNumber) return;
    window.open(`${trackingUrl}${encodeURIComponent(trackingNumber)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <main className="bg-gray-1 py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-8">
        <section className="bg-white p-6 shadow-1 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral">{copy.deliveryStatus}</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-charcoal">{copy.trackYourOrder}</h1>
          <p className="mt-4 text-sm leading-6 text-gray-6">{copy.enterTheTrackingNumberFromYourShippingEm}</p>
          <form onSubmit={track} className="mt-8 space-y-5">
            <label className="block text-sm font-medium text-charcoal">{copy.trackingNumber}<input name="trackingNumber" required autoComplete="off" placeholder={copy.eGLP00123456789012} className="mt-2 h-12 w-full border border-gray-3 px-4 text-sm uppercase outline-none focus:border-coral focus:ring-1 focus:ring-coral" /></label>
            <button className="w-full bg-coral px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-coral-dark">{copy.trackDelivery}</button>
          </form>
          <div className="mt-8 space-y-3 border-t border-gray-3 pt-6 text-sm leading-6 text-gray-6">
            <p><span className="font-semibold text-charcoal">{copy.stillWaitingForATrackingNumber}</span> {copy.weLlEmailItToYouAsSoonAsYourOrderShipsYo}</p>
            <p>{copy.needHelp} <Link href="/contact" className="font-semibold text-charcoal underline underline-offset-4">{copy.contactUs}</Link> {copy.withYourOrderNumber}</p>
          </div>
        </section>
      </div>
    </main>
  );
}
