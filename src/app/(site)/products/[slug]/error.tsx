"use client";

import { useLocale } from "use-intl";
import { Link } from "@/i18n/client";

export default function ProductError() {
  const english = useLocale() === "en";
  return (
    <main className="mx-auto max-w-xl px-5 py-20 text-center text-[#0f1f39]">
      <h1 className="text-2xl font-bold">
        {english ? "We couldn’t load this product" : "Non siamo riusciti a caricare il prodotto"}
      </h1>
      <p className="mt-3">
        {english ? "Please try again in a moment." : "Riprova tra qualche istante."}
      </p>
      <div className="mt-6 flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-full bg-[#73d5fc] px-6 py-3 font-bold"
        >
          {english ? "Try again" : "Riprova"}
        </button>
        <Link href="/shop" className="underline underline-offset-4">
          {english ? "Back to shop" : "Torna al negozio"}
        </Link>
      </div>
    </main>
  );
}
