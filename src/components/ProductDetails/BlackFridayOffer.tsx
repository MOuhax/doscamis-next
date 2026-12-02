"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { useChristmasDeliveryNote } from "@/hooks/usePromotionCountdown";
import { BLACK_FRIDAY_TIERS as TIERS, getBlackFridayTierStatus } from "@/lib/blackFriday";

// Compact on purpose: the countdown lives in the sitewide top bar.
// Informational only: the discount is applied automatically in the cart.
export default function BlackFridayOffer({ className = "mt-4" }: { className?: string }) {
  const { cartCount } = useCart();
  const christmasNote = useChristmasDeliveryNote();
  // The cart is restored from browser storage, so wait for mount to read it
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const inCart = mounted ? cartCount : 0;
  const { activeTier, nextTier, missing } = getBlackFridayTierStatus(inCart);

  let message: React.ReactNode;
  if (!nextTier) {
    message = <>✓ Sconto massimo attivo</>;
  } else if (inCart === 0) {
    message = <>Sconto automatico nel carrello</>;
  } else {
    message = (
      <>
        Aggiungine <strong className="text-[#c6f432]">{missing}</strong>: ne paghi {nextTier.pay} su {nextTier.take}
      </>
    );
  }

  return (
    <div className={`${className} rounded-md bg-[#0f1a12] px-3 py-2.5 text-white`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 text-[11px] font-extrabold uppercase tracking-[0.06em]">
          Black <span className="text-[#c6f432]">Friday</span>
          {/* Phones: the chips would wrap, and the top bar already says it */}
          <span className="hidden sm:inline"> prorogato</span>
        </span>
        {TIERS.map((tier) => {
          const isActive = activeTier?.take === tier.take;
          return (
            <span
              key={tier.take}
              className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${isActive ? "bg-[#c6f432] text-[#0f1a12]" : "bg-white/10"}`}
            >
              {tier.take} paghi {tier.pay}
            </span>
          );
        })}
      </div>
      <p className="mt-1.5 text-[12px] leading-snug text-white/80" aria-live="polite">
        {message} · <span aria-hidden="true">🎁</span> Portachiavi gratis
      </p>
      {christmasNote && (
        <p className="mt-1 text-[12px] leading-snug text-[#c6f432]">
          <span aria-hidden="true">🎄</span> {christmasNote}
        </p>
      )}
    </div>
  );
}
