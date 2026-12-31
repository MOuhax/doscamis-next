"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/client";

export default function MobileShopBar({ locale }: { locale: "es" | "en" }) {
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("campaign-hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPastHero(entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="pointer-events-none sticky bottom-0 z-30 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] pr-24 md:hidden">
      <Link
        href="/shop"
        prefetch={false}
        className={`mx-auto flex min-h-14 max-w-sm items-center justify-between gap-2 rounded-full bg-[#0f1f39] py-2 pl-4 pr-2 font-extrabold text-white shadow-lg ${pastHero ? "pointer-events-auto" : "invisible"}`}
      >
        <span className="text-xs leading-tight min-[375px]:text-sm">
          {locale === "es" ? "3 camisetas por 2" : "3 shirts for 2"}
        </span>
        <span className="shrink-0 rounded-full bg-[#73d5fc] px-4 py-3 text-sm text-[#08162b]">
          {locale === "es" ? "Comprar" : "Shop now"} <span aria-hidden="true">→</span>
        </span>
      </Link>
    </div>
  );
}
