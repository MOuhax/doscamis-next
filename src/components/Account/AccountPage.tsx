"use client";
import { Link, useCopy } from "@/i18n/client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

const inputClass = "mt-2 h-12 w-full border border-gray-3 px-4 text-sm text-charcoal outline-none focus:border-coral focus:ring-1 focus:ring-coral";

export default function AccountPage() {
  const copy = useCopy();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("view") === "register" ? "register" : "login";
  const [tab, setTab] = useState<"login" | "register">(initialTab);
  const [message, setMessage] = useState("");

  function unavailable(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(copy.weReSettingUpAccountAccessAsPartOfOurMov);
  }

  return (
    <main className="bg-gray-1 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-8">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-coral">{copy.your2TSKitsAccount}</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-charcoal sm:text-4xl">{copy.welcomeBack}</h1>
          <p className="mx-auto mt-3 max-w-xl text-gray-6">{copy.signInToSeeYourOrdersAndManageYourDetail}</p>
        </div>

        <div className="mx-auto max-w-xl bg-white p-6 shadow-1 sm:p-9">
          <div className="grid grid-cols-2 border-b border-gray-3">
            <button type="button" onClick={() => { setTab("login"); setMessage(""); }} className={`border-b-2 px-4 py-4 text-sm font-bold uppercase tracking-[0.14em] ${tab === "login" ? "border-coral text-coral" : "border-transparent text-gray-5"}`}>{copy.signIn}</button>
            <button type="button" onClick={() => { setTab("register"); setMessage(""); }} className={`border-b-2 px-4 py-4 text-sm font-bold uppercase tracking-[0.14em] ${tab === "register" ? "border-coral text-coral" : "border-transparent text-gray-5"}`}>{copy.register}</button>
          </div>

          {tab === "login" ? (
            <form onSubmit={unavailable} className="mt-7 space-y-5">
              <label className="block text-sm font-medium text-charcoal">{copy.emailAddress}<input className={inputClass} type="email" autoComplete="email" required /></label>
              <label className="block text-sm font-medium text-charcoal">{copy.password}<input className={inputClass} type="password" autoComplete="current-password" required minLength={8} /></label>
              <div className="flex items-center justify-between gap-4 text-sm">
                <label className="flex items-center gap-2 text-gray-6"><input type="checkbox" className="rounded-sm text-coral focus:ring-coral" /> {copy.rememberMe}</label>
                <button type="button" onClick={() => setMessage(copy.passwordRecoveryWillBeAvailableOnceAccou)} className="font-semibold text-charcoal underline underline-offset-4">{copy.forgotYourPassword}</button>
              </div>
              <button className="w-full bg-coral px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-coral-dark">{copy.signIn}</button>
            </form>
          ) : (
            <form onSubmit={unavailable} className="mt-7 space-y-5">
              <label className="block text-sm font-medium text-charcoal">{copy.emailAddress}<input className={inputClass} type="email" autoComplete="email" required /></label>
              <label className="block text-sm font-medium text-charcoal">{copy.password}<input className={inputClass} type="password" autoComplete="new-password" required minLength={8} /></label>
              <p className="text-xs leading-5 text-gray-6">{copy.weLlUseYourPersonalInformationToImproveY}</p>
              <button className="w-full bg-charcoal px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white hover:bg-ink">{copy.createAccount}</button>
            </form>
          )}

          {message && <p role="status" className="mt-5 border-l-4 border-yellow-500 bg-yellow-50 px-4 py-3 text-sm leading-6 text-charcoal">{message}</p>}
          <div className="mt-7 border-t border-gray-3 pt-6 text-center text-sm text-gray-6">
            {copy.wantToCheckAPurchase} <Link href="/order-tracking" className="font-semibold text-charcoal underline underline-offset-4">{copy.trackAnOrder}</Link>
          </div>
        </div>
      </div>
    </main>
  );
}

