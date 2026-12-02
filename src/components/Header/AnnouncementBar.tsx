"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePromotionCountdown } from "@/hooks/usePromotionCountdown";

const pad = (value: number) => String(value).padStart(2, "0");
const TIERS = ["Prendi 3 paghi 2", "Prendi 5 paghi 3", "Prendi 7 paghi 4"];
const EXTENDED = "Prorogato fino a lunedì 7";

const price = (
  <span className="flex items-center gap-1.5">
    Maglie da <span className="text-[#c6f432]">29,99 €</span>
    <s className="font-semibold text-white/50">34,99 €</s>
  </span>
);

// Height must match the spacer under the fixed header (h-8)
export default function AnnouncementBar() {
  const { days, hours, minutes, seconds } = usePromotionCountdown();
  const countdown = `Termina tra ${days}g ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  // Mobile is too narrow for the whole offer, so it rotates one line at a time
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % (TIERS.length + 3)), 2500);
    return () => window.clearInterval(timer);
  }, []);
  // Price first: it is the clearest hook for visitors coming from ads
  const mobileText =
    slide === 0 ? price : slide <= TIERS.length ? TIERS[slide - 1] : slide === TIERS.length + 1 ? EXTENDED : countdown;

  return (
    <Link
      href="/shop"
      className="flex h-8 items-center justify-center gap-2 bg-[#0f1a12] px-3 text-[11px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#16261a]"
    >
      <span>
        Black <span className="text-[#c6f432]">Friday</span>
        <span className="hidden sm:inline"> prorogato</span>
      </span>
      <span aria-hidden="true" className="text-white/40">·</span>

      <span key={slide} className="flex tabular-nums sm:hidden">
        {mobileText}
      </span>

      <span className="hidden items-center gap-2 sm:flex">
        {price}
        <span aria-hidden="true" className="text-white/40">·</span>
        Prendi 3 paghi 2 · 5 paghi 3 · 7 paghi 4
        <span aria-hidden="true" className="hidden text-white/40 lg:inline">·</span>
        <span className="hidden tabular-nums text-[#c6f432] lg:inline">Fino a lunedì 7 · {countdown}</span>
      </span>
    </Link>
  );
}
