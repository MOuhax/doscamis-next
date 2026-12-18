"use client";
import { Link, useCopy } from "@/i18n/client";

import { useEffect, useState } from "react";
import { usePromotionCountdown } from "@/hooks/usePromotionCountdown";

const pad = (value: number) => String(value).padStart(2, "0");

// Height must match the spacer under the fixed header (h-8)
export default function AnnouncementBar() {
  const copy = useCopy();
  const TIERS = [copy.get3PayFor2, copy.get5PayFor3, copy.get7PayFor4];

  const GIFT = copy.freeKeyring;

  const price = (
    <span className="flex items-center gap-1.5">
      {copy.shirtsFrom} <span className="text-[#73d5fc]">{copy.offerPrice}</span>
      <s className="font-semibold text-white/50">{copy.regularPrice}</s>
    </span>
  );

  const { days, hours, minutes, seconds } = usePromotionCountdown();
  const countdown = `${copy.endsIn} ${days}${copy.dayAbbreviation} ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  // Mobile is too narrow for the whole offer, so it rotates one line at a time
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % (TIERS.length + 3)), 2500);
    return () => window.clearInterval(timer);
  }, []);
  // Price first: it is the clearest hook for visitors coming from ads
  const mobileText =
    slide === 0 ? price : slide <= TIERS.length ? TIERS[slide - 1] : slide === TIERS.length + 1 ? GIFT : countdown;

  return (
    <Link
      href="/shop"
      className="flex h-8 items-center justify-center gap-2 bg-[#0f1f39] px-3 text-[11px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#172d52]"
    >
      <span>
        {copy.christmas} <span className="text-[#73d5fc]">{copy.special}</span>
      </span>
      <span aria-hidden="true" className="text-white/40">·</span>

      <span key={slide} className="flex tabular-nums sm:hidden">
        {mobileText}
      </span>

      <span className="hidden items-center gap-2 sm:flex">
        {price}
        <span aria-hidden="true" className="text-white/40">·</span>
        {copy.offerTiers}
        <span aria-hidden="true" className="hidden text-white/40 lg:inline">·</span>
        <span className="hidden tabular-nums text-[#73d5fc] lg:inline">{copy.until31December} {countdown}</span>
      </span>
    </Link>
  );
}
