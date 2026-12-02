"use client";

import { useChristmasDeliveryNote, usePromotionCountdown } from "@/hooks/usePromotionCountdown";

export default function OfferCountdown() {
  const remaining = usePromotionCountdown();
  const christmasNote = useChristmasDeliveryNote();

  return (
    <section className="py-5 text-center font-product" aria-labelledby="offer-countdown-title">
      <p id="offer-countdown-title" className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#000]">
        Black Friday prorogato fino a lunedì 7 · Scade tra
      </p>
      <div className="flex justify-center gap-1.5 sm:gap-2">
        {(
          [
            [remaining.days, "Giorni"],
            [remaining.hours, "Ore"],
            [remaining.minutes, "Min"],
            [remaining.seconds, "Sec"],
          ] as const
        ).map(([value, label]) => (
          <div key={label} className="w-[62px] rounded bg-[#000] px-2 py-2 text-white sm:w-[72px]">
            <span className="block text-[20px] font-bold tabular-nums leading-tight sm:text-[22px]">{String(value).padStart(2, "0")}</span>
            <span className="block text-[8px] font-semibold uppercase tracking-[0.08em] text-white/70">{label}</span>
          </div>
        ))}
      </div>
      {christmasNote && (
        <p className="mt-2.5 px-4 text-[12px] font-semibold text-[#000]">
          <span aria-hidden="true">🎄</span> {christmasNote}
        </p>
      )}
    </section>
  );
}
