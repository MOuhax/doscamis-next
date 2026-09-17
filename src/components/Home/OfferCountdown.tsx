"use client";

import { useEffect, useRef, useState } from "react";

type RemainingTime = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const initialTime: RemainingTime = {
  days: 10,
  hours: 2,
  minutes: 59,
  seconds: 17,
};

export default function OfferCountdown() {
  const target = useRef<number | null>(null);
  const [remaining, setRemaining] = useState(initialTime);

  useEffect(() => {
    target.current =
      Date.now() +
      (((initialTime.days * 24 + initialTime.hours) * 60 + initialTime.minutes) * 60 +
        initialTime.seconds) *
        1000;

    const update = () => {
      const difference = Math.max(0, (target.current ?? Date.now()) - Date.now());
      setRemaining({
        days: Math.floor(difference / 86_400_000),
        hours: Math.floor((difference / 3_600_000) % 24),
        minutes: Math.floor((difference / 60_000) % 60),
        seconds: Math.floor((difference / 1_000) % 60),
      });
    };

    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="py-5 text-center font-product" aria-labelledby="offer-countdown-title">
      <p id="offer-countdown-title" className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#1D2939]">
        Scadenza sconti tra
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
          <div key={label} className="w-[62px] rounded bg-[#1D2939] px-2 py-2 text-white sm:w-[72px]">
            <span className="block text-[20px] font-bold tabular-nums leading-tight sm:text-[22px]">{String(value).padStart(2, "0")}</span>
            <span className="block text-[8px] font-semibold uppercase tracking-[0.08em] text-white/70">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
