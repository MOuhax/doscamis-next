"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { useChristmasDeliveryNote } from "@/hooks/usePromotionCountdown";
import { BLACK_FRIDAY_TIERS as TIERS, getBlackFridayTierStatus } from "@/lib/blackFriday";

// Compact on purpose: the sitewide top bar repeats the offer.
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
        Aggiungine <strong className="text-[#b3121f]">{missing}</strong>: ne paghi {nextTier.pay} su {nextTier.take}
      </>
    );
  }

  return (
    <div className={`${className} rounded-md border border-[#b3121f]/25 bg-white px-3 py-2.5 text-[#000]`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 text-[11px] font-extrabold uppercase tracking-[0.06em]">
          Speciale <span className="text-[#b3121f]">Natale</span>
        </span>
        {TIERS.map((tier) => {
          const isActive = activeTier?.take === tier.take;
          return (
            <span
              key={tier.take}
              className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${isActive ? "bg-[#b3121f] text-white" : "bg-[#b3121f]/[0.07] text-[#b3121f]"}`}
            >
              {tier.take} paghi {tier.pay}
            </span>
          );
        })}
      </div>
      <p className="mt-1.5 text-[12px] leading-snug text-[#000]/70" aria-live="polite">
        {message} · <span aria-hidden="true">🎁</span> Portachiavi gratis
      </p>
      {christmasNote && (
        <p className="mt-1 text-[12px] leading-snug text-[#b3121f]">
          <span aria-hidden="true">🎄</span> {christmasNote}
        </p>
      )}
    </div>
  );
}
