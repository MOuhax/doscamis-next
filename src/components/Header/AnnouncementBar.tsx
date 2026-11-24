"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePromotionCountdown } from "@/hooks/usePromotionCountdown";

const pad = (value: number) => String(value).padStart(2, "0");
const TIERS = ["Prendi 3 paghi 2", "Prendi 5 paghi 3", "Prendi 7 paghi 4"];

// Height must match the spacer under the fixed header (h-8)
export default function AnnouncementBar() {
  const { days, hours, minutes, seconds } = usePromotionCountdown();
  const countdown = `Termina tra ${days}g ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  // Mobile is too narrow for the whole offer, so it rotates one line at a time
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % (TIERS.length + 1)), 2500);
    return () => window.clearInterval(timer);
  }, []);
  const mobileText = slide < TIERS.length ? TIERS[slide] : countdown;

  return (
    <Link
      href="/shop"
      className="flex h-8 items-center justify-center gap-2 bg-[#0f1a12] px-3 text-[11px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#16261a]"
    >
      <span>
        Black <span className="text-[#c6f432]">Friday</span>
      </span>
      <span aria-hidden="true" className="text-white/40">·</span>

      <span key={slide} className="tabular-nums sm:hidden">
        {mobileText}
      </span>

      <span className="hidden items-center gap-2 sm:flex">
        {TIERS.map((tier) => (
          <span key={tier} className="flex items-center gap-2">
            {tier}
            <span aria-hidden="true" className="text-white/40">·</span>
          </span>
        ))}
        <span className="tabular-nums text-[#c6f432]">{countdown}</span>
      </span>
    </Link>
  );
}
