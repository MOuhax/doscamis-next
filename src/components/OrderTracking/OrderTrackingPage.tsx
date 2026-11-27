"use client";

import Link from "next/link";

const TRACKING_URL = "https://t.17track.net/it#nums=";

export default function OrderTrackingPage() {
  function track(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const trackingNumber = String(form.get("trackingNumber") ?? "").replace(/\s+/g, "").toUpperCase();
    if (!trackingNumber) return;
    window.open(`${TRACKING_URL}${encodeURIComponent(trackingNumber)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <main className="bg-gray-1 py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-8">
        <section className="bg-white p-6 shadow-1 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral">Stato spedizione</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-charcoal">Traccia il tuo ordine</h1>
          <p className="mt-4 text-sm leading-6 text-gray-6">Inserisci il numero di tracking che trovi nell&apos;email di spedizione. Ti mostreremo lo stato aggiornato della consegna su 17TRACK.</p>
          <form onSubmit={track} className="mt-8 space-y-5">
            <label className="block text-sm font-medium text-charcoal">Numero di tracking *<input name="trackingNumber" required autoComplete="off" placeholder="es. LP00123456789012" className="mt-2 h-12 w-full border border-gray-3 px-4 text-sm uppercase outline-none focus:border-coral focus:ring-1 focus:ring-coral" /></label>
            <button className="w-full bg-coral px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-coral-dark">Traccia spedizione</button>
          </form>
          <div className="mt-8 space-y-3 border-t border-gray-3 pt-6 text-sm leading-6 text-gray-6">
            <p><span className="font-semibold text-charcoal">Non hai ancora il numero di tracking?</span> Lo riceverai via email appena il tuo ordine viene spedito. Puoi anche usare il link &quot;Visualizza il tuo ordine&quot; nell&apos;email di conferma.</p>
            <p>Hai bisogno di aiuto? <Link href="/contact" className="font-semibold text-charcoal underline underline-offset-4">Contattaci</Link> con il numero d&apos;ordine.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
