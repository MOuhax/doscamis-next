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
    setMessage("Account authentication is being connected during the WooCommerce migration. You can still check out as a guest.");
  }

  return (
    <main className="bg-gray-1 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral">Your 2TSKits account</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-charcoal sm:text-4xl">Welcome back</h1>
          <p className="mx-auto mt-3 max-w-xl text-gray-6">Sign in to view orders and manage your details, or create an account for faster checkout.</p>
        </div>

        <div className="mx-auto max-w-xl bg-white p-6 shadow-1 sm:p-9">
          <div className="grid grid-cols-2 border-b border-gray-3">
            <button type="button" onClick={() => { setTab("login"); setMessage(""); }} className={`border-b-2 px-4 py-4 text-sm font-bold uppercase tracking-[0.14em] ${tab === "login" ? "border-coral text-coral" : "border-transparent text-gray-5"}`}>Sign in</button>
            <button type="button" onClick={() => { setTab("register"); setMessage(""); }} className={`border-b-2 px-4 py-4 text-sm font-bold uppercase tracking-[0.14em] ${tab === "register" ? "border-coral text-coral" : "border-transparent text-gray-5"}`}>Register</button>
          </div>

          {tab === "login" ? (
            <form onSubmit={unavailable} className="mt-7 space-y-5">
              <label className="block text-sm font-medium text-charcoal">Email address *<input className={inputClass} type="email" autoComplete="email" required /></label>
              <label className="block text-sm font-medium text-charcoal">Password *<input className={inputClass} type="password" autoComplete="current-password" required minLength={8} /></label>
              <div className="flex items-center justify-between gap-4 text-sm">
                <label className="flex items-center gap-2 text-gray-6"><input type="checkbox" className="rounded-sm text-coral focus:ring-coral" /> Remember me</label>
                <button type="button" onClick={() => setMessage("Password recovery will be available when account authentication is connected.")} className="font-semibold text-charcoal underline underline-offset-4">Lost your password?</button>
              </div>
              <button className="w-full bg-coral px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-coral-dark">Sign in</button>
            </form>
          ) : (
            <form onSubmit={unavailable} className="mt-7 space-y-5">
              <label className="block text-sm font-medium text-charcoal">Email address *<input className={inputClass} type="email" autoComplete="email" required /></label>
              <label className="block text-sm font-medium text-charcoal">Password *<input className={inputClass} type="password" autoComplete="new-password" required minLength={8} /></label>
              <p className="text-xs leading-5 text-gray-6">Your personal data will be used to support your experience and manage access to your account.</p>
              <button className="w-full bg-charcoal px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-ink">Create account</button>
            </form>
          )}

          {message && <p role="status" className="mt-5 border-l-4 border-yellow-500 bg-yellow-50 px-4 py-3 text-sm leading-6 text-charcoal">{message}</p>}
          <div className="mt-7 border-t border-gray-3 pt-6 text-center text-sm text-gray-6">
            Checking an existing purchase? <Link href="/order-tracking" className="font-semibold text-charcoal underline underline-offset-4">Track an order</Link>
          </div>
        </div>
      </div>
    </main>
  );
}

