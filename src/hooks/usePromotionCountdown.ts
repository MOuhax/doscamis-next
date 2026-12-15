"use client";

import { useEffect, useState } from "react";

// Speciale Natale (Black Friday tiers kept for Christmas): end Thu 31 Dec 2026
// at 23:59:59 Italian time (CET, UTC+1)
export const PROMOTION_END = Date.parse("2026-12-31T23:59:59+01:00");

// Last safe order times to arrive by Christmas
// (6-10 working days + 4-6 for printing, see docs/marketing-dec-2026.md)
const PERSONALISED_CHRISTMAS_CUTOFF = Date.parse("2026-12-04T23:59:59+01:00");
const PLAIN_CHRISTMAS_CUTOFF = Date.parse("2026-12-10T23:59:59+01:00");

export type RemainingTime = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const getRemaining = (): RemainingTime => {
  const difference = Math.max(0, PROMOTION_END - Date.now());
  return {
    days: Math.floor(difference / 86_400_000),
    hours: Math.floor((difference / 3_600_000) % 24),
    minutes: Math.floor((difference / 60_000) % 60),
    seconds: Math.floor((difference / 1_000) % 60),
  };
};

export function usePromotionCountdown() {
  // Starts at zero so server and client render the same markup
  const [remaining, setRemaining] = useState<RemainingTime>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const update = () => setRemaining(getRemaining());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return remaining;
}

export function useChristmasDeliveryNote() {
  // Null until mount so server and client render the same markup
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    const now = Date.now();
    // After the last cutoff nothing can be promised for Christmas, so say nothing
    setNote(
      now <= PERSONALISED_CHRISTMAS_CUTOFF
        ? "Con nome e numero: ordina entro venerdì 4 dicembre per averla a Natale"
        : now <= PLAIN_CHRISTMAS_CUTOFF
          ? "Per Natale ordina entro giovedì 10 dicembre, senza nome e numero"
          : null,
    );
  }, []);

  return note;
}
