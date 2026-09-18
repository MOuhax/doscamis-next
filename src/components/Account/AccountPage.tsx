"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

const inputClass = "mt-2 h-12 w-full border border-gray-3 px-4 text-sm text-charcoal outline-none focus:border-coral focus:ring-1 focus:ring-coral";

export default function AccountPage() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("view") === "register" ? "register" : "login";
  const [tab, setTab] = useState<"login" | "register">(initialTab);
  const [message, setMessage] = useState("");

  function unavailable(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("L'autenticazione account è in fase di configurazione durante la migrazione da WooCommerce. Puoi comunque procedere come ospite.");
  }

  return (
    <main className="bg-gray-1 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral">Il tuo account 2TSKits</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-charcoal sm:text-4xl">Bentornato</h1>
          <p className="mx-auto mt-3 max-w-xl text-gray-6">Accedi per vedere i tuoi ordini e gestire i tuoi dati, oppure crea un account per un checkout più veloce.</p>
        </div>

        <div className="mx-auto max-w-xl bg-white p-6 shadow-1 sm:p-9">
          <div className="grid grid-cols-2 border-b border-gray-3">
            <button type="button" onClick={() => { setTab("login"); setMessage(""); }} className={`border-b-2 px-4 py-4 text-sm font-bold uppercase tracking-[0.14em] ${tab === "login" ? "border-coral text-coral" : "border-transparent text-gray-5"}`}>Accedi</button>
            <button type="button" onClick={() => { setTab("register"); setMessage(""); }} className={`border-b-2 px-4 py-4 text-sm font-bold uppercase tracking-[0.14em] ${tab === "register" ? "border-coral text-coral" : "border-transparent text-gray-5"}`}>Registrati</button>
          </div>

          {tab === "login" ? (
            <form onSubmit={unavailable} className="mt-7 space-y-5">
              <label className="block text-sm font-medium text-charcoal">Indirizzo email *<input className={inputClass} type="email" autoComplete="email" required /></label>
              <label className="block text-sm font-medium text-charcoal">Password *<input className={inputClass} type="password" autoComplete="current-password" required minLength={8} /></label>
              <div className="flex items-center justify-between gap-4 text-sm">
                <label className="flex items-center gap-2 text-gray-6"><input type="checkbox" className="rounded-sm text-coral focus:ring-coral" /> Ricordami</label>
                <button type="button" onClick={() => setMessage("Il recupero password sarà disponibile quando l'autenticazione sarà connessa.")} className="font-semibold text-charcoal underline underline-offset-4">Password dimenticata?</button>
              </div>
              <button className="w-full bg-coral px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-coral-dark">Accedi</button>
            </form>
          ) : (
            <form onSubmit={unavailable} className="mt-7 space-y-5">
              <label className="block text-sm font-medium text-charcoal">Indirizzo email *<input className={inputClass} type="email" autoComplete="email" required /></label>
              <label className="block text-sm font-medium text-charcoal">Password *<input className={inputClass} type="password" autoComplete="new-password" required minLength={8} /></label>
              <p className="text-xs leading-5 text-gray-6">I tuoi dati personali saranno usati per migliorare la tua esperienza e gestire l&apos;accesso al tuo account.</p>
              <button className="w-full bg-charcoal px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-ink">Crea account</button>
            </form>
          )}

          {message && <p role="status" className="mt-5 border-l-4 border-yellow-500 bg-yellow-50 px-4 py-3 text-sm leading-6 text-charcoal">{message}</p>}
          <div className="mt-7 border-t border-gray-3 pt-6 text-center text-sm text-gray-6">
            Vuoi controllare un acquisto? <Link href="/order-tracking" className="font-semibold text-charcoal underline underline-offset-4">Traccia un ordine</Link>
          </div>
        </div>
      </div>
    </main>
  );
}

