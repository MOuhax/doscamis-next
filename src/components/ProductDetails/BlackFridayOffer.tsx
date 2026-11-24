"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { usePromotionCountdown } from "@/hooks/usePromotionCountdown";
import { formatPrice } from "@/utils/formatePrice";

const TIERS = [
  { take: 3, pay: 2 },
  { take: 5, pay: 3 },
  { take: 7, pay: 4 },
] as const;

const pad = (value: number) => String(value).padStart(2, "0");
const shirts = (count: number) => `${count} ${count === 1 ? "maglia" : "maglie"}`;

// Informational only: the discount is applied automatically in the cart,
// so the tiers are not buttons and never change the quantity.
export default function BlackFridayOffer({ unitPrice }: { unitPrice: number }) {
  const { days, hours, minutes, seconds } = usePromotionCountdown();
  const { cartCount } = useCart();
  // The cart is restored from browser storage, so wait for mount to read it
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const inCart = mounted ? cartCount : 0;
  const activeTier = [...TIERS].reverse().find((tier) => inCart >= tier.take);
  const nextTier = TIERS.find((tier) => inCart < tier.take);

  let message: React.ReactNode;
  if (!nextTier) {
    message = <>✓ Sconto massimo attivo: prendi 7, paghi 4</>;
  } else if (inCart === 0) {
    message = <>Aggiungi {shirts(3)} al carrello, anche diverse: lo sconto si applica da solo.</>;
  } else {
    const missing = nextTier.take - inCart;
    message = (
      <>
        {activeTier ? "✓ Sconto attivo. " : `Hai ${shirts(inCart)} nel carrello. `}
        Aggiungine <strong className="text-[#c6f432]">{missing}</strong> e ne paghi solo {nextTier.pay} su {nextTier.take}.
      </>
    );
  }

  return (
    <div className="mt-5 overflow-hidden rounded-lg bg-[#0f1a12] text-white">
      <div className="flex items-center justify-between gap-3 px-4 pt-3.5">
        <p className="text-[14px] font-extrabold uppercase tracking-[0.06em]">
          Black <span className="text-[#c6f432]">Friday</span>
        </p>
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-white/70">
          Termina tra{" "}
          <span className="tabular-nums text-white">
            {days}g {pad(hours)}:{pad(minutes)}:{pad(seconds)}
          </span>
        </p>
      </div>

      <ul className="grid grid-cols-3 gap-2 px-4 pt-3">
        {TIERS.map((tier) => {
          const isActive = activeTier?.take === tier.take;
          return (
            <li
              key={tier.take}
              className={`rounded-md px-2 py-2.5 text-center ${isActive ? "bg-[#c6f432] text-[#0f1a12]" : "bg-white/[0.06]"}`}
            >
              <span className="block text-[12px] font-bold uppercase leading-tight">
                Prendi {tier.take}
                <br />
                <span className={isActive ? "" : "text-[#c6f432]"}>paghi {tier.pay}</span>
              </span>
              <span className={`mt-1 block text-[11px] ${isActive ? "font-semibold" : "text-white/60"}`}>
                {formatPrice((unitPrice * tier.pay) / tier.take)}/maglia
              </span>
            </li>
          );
        })}
      </ul>

      <p className="px-4 pt-3 text-[12.5px] leading-snug text-white" aria-live="polite">
        {message}
      </p>
      <p className="px-4 pb-3.5 pt-1.5 text-[12px] text-white/70">
        <span aria-hidden="true">🎁</span> In regalo il portachiavi della tua squadra
      </p>
    </div>
  );
}
