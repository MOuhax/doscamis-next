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
    <section className="py-6 text-center" aria-labelledby="offer-countdown-title">
      <p id="offer-countdown-title" className="mb-3 text-xs font-extrabold uppercase tracking-[0.14em] text-black">
        Scadenza sconti tra
      </p>
      <div className="flex justify-center gap-2 sm:gap-3">
        {(
          [
            [remaining.days, "Days"],
            [remaining.hours, "Hours"],
            [remaining.minutes, "Minutes"],
            [remaining.seconds, "Seconds"],
          ] as const
        ).map(([value, label]) => (
          <div key={label} className="w-[70px] rounded-md bg-black px-2 py-2 text-white sm:w-[82px]">
            <span className="block text-2xl font-bold tabular-nums">{String(value).padStart(2, "0")}</span>
            <span className="block text-[9px] font-semibold uppercase tracking-wider text-white/75">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
