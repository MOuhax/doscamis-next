"use client";
import { Link, useCopy } from "@/i18n/client";

import { useEffect, useState } from "react";

// Height must match the spacer under the fixed header (h-8)
export default function AnnouncementBar() {
  const copy = useCopy();
  const slides = [copy.get3PayFor2, copy.get5PayFor3, copy.get7PayFor4, copy.freeKeyring];

  const price = (
    <span className="flex items-center gap-1.5">
      {copy.shirtsFrom} <span className="text-[#73d5fc]">{copy.offerPrice}</span>
    </span>
  );

  // Mobile is too narrow for the whole offer, so it rotates one line at a time
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSlide((value) => (value + 1) % (slides.length + 1)), 2500);
    return () => window.clearInterval(timer);
  }, [slides.length]);
  // Price first: it is the clearest hook for visitors coming from ads
  const mobileText = slide === 0 ? price : slides[slide - 1];

  return (
    <Link
      href="/shop"
      className="flex h-8 items-center justify-center gap-2 bg-[#0f1f39] px-3 text-[10px] min-[400px]:text-[11px] font-bold uppercase tracking-[0.04em] sm:tracking-[0.08em] text-white transition-colors hover:bg-[#172d52]"
    >
      <span key={slide} className="flex tabular-nums sm:hidden">
        {mobileText}
      </span>

      <span className="hidden items-center gap-2 sm:flex">
        {price}
        <span aria-hidden="true" className="text-white/40">·</span>
        {copy.offerTiers}
        <span aria-hidden="true" className="hidden text-white/40 lg:inline">·</span>
        <span className="hidden text-[#73d5fc] lg:inline">{copy.freeKeyring}</span>
      </span>
    </Link>
  );
}
