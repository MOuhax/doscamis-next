"use client";

import { useEffect, useState } from "react";

// Black Friday ends 30 Nov 2026 at 23:59:59 Italian time (CET, UTC+1)
export const PROMOTION_END = Date.parse("2026-11-30T23:59:59+01:00");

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
