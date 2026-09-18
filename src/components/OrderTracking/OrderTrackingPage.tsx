"use client";

import { useState } from "react";
import { formatPrice } from "@/utils/formatePrice";

type TrackedOrder = {
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  updatedAt: string;
  itemCount: number;
};

export default function OrderTrackingPage() {
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);

  async function track(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setOrder(null);
    setLoading(true);
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: form.get("orderNumber"), email: form.get("email") }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setOrder(result.order);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Ordine non trovato. Riprova.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bg-gray-1 py-12 sm:py-16">
      <div className="mx-auto max-w-2xl px-4 sm:px-8">
        <section className="bg-white p-6 shadow-1 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral">Stato ordine</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-charcoal">Traccia il tuo ordine</h1>
          <p className="mt-4 text-sm leading-6 text-gray-6">Inserisci il numero d&apos;ordine dalla conferma e l&apos;email usata al checkout.</p>
          <form onSubmit={track} className="mt-8 space-y-5">
            <label className="block text-sm font-medium text-charcoal">Numero ordine *<input name="orderNumber" required placeholder="es. 2TS-ABC123-4DEF" className="mt-2 h-12 w-full border border-gray-3 px-4 text-sm uppercase outline-none focus:border-coral focus:ring-1 focus:ring-coral" /></label>
            <label className="block text-sm font-medium text-charcoal">Email *<input name="email" required type="email" autoComplete="email" className="mt-2 h-12 w-full border border-gray-3 px-4 text-sm outline-none focus:border-coral focus:ring-1 focus:ring-coral" /></label>
            <button disabled={loading} className="w-full bg-coral px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-coral-dark disabled:opacity-60">{loading ? "Ricerca ordine…" : "Traccia ordine"}</button>
          </form>
          {message && <p role="alert" className="mt-5 border-l-4 border-red-500 bg-red-50 px-4 py-3 text-sm leading-6 text-charcoal">{message}</p>}
          {order && (
            <div className="mt-7 border border-gray-3 p-5" role="status">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div><p className="text-xs font-bold uppercase tracking-wider text-gray-5">Ordine</p><p className="mt-1 font-display text-xl font-bold">{order.orderNumber}</p></div>
                <span className="bg-coral/10 px-3 py-1.5 text-xs font-bold text-coral">{order.status.replaceAll("_", " ")}</span>
              </div>
              <dl className="mt-5 grid gap-4 border-t border-gray-3 pt-5 sm:grid-cols-3">
                <div><dt className="text-xs uppercase tracking-wider text-gray-5">Data</dt><dd className="mt-1 text-sm font-semibold">{new Date(order.createdAt).toLocaleDateString("it-IT")}</dd></div>
                <div><dt className="text-xs uppercase tracking-wider text-gray-5">Articoli</dt><dd className="mt-1 text-sm font-semibold">{order.itemCount}</dd></div>
                <div><dt className="text-xs uppercase tracking-wider text-gray-5">Totale</dt><dd className="mt-1 text-sm font-semibold">{formatPrice(order.total)}</dd></div>
              </dl>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
