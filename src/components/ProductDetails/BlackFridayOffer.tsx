"use client";
import { useTranslations } from "use-intl";
import { useCopy } from "@/i18n/client";

import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { useChristmasDeliveryNote } from "@/hooks/usePromotionCountdown";
import { BLACK_FRIDAY_TIERS as TIERS, getBlackFridayTierStatus } from "@/lib/blackFriday";

// Compact on purpose: the sitewide top bar repeats the offer.
// Informational only: the discount is applied automatically in the cart.
export default function BlackFridayOffer({ className = "mt-4" }: { className?: string }) {
  const copy = useCopy();
  const t = useTranslations();
  const { cartCount } = useCart();
  const christmasNote = useChristmasDeliveryNote();
  // The cart is restored from browser storage, so wait for mount to read it
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const inCart = mounted ? cartCount : 0;
  const { activeTier, nextTier, missing } = getBlackFridayTierStatus(inCart);

  let message: React.ReactNode;
  if (!nextTier) {
    message = <>{copy.maximumDiscountApplied}</>;
  } else if (inCart === 0) {
    message = <>{copy.automaticDiscountInYourCart}</>;
  } else {
    message = (
      <>
        {t.rich("nextShirtOffer", {
          count: missing,
          take: nextTier.take,
          pay: nextTier.pay,
          strong: (text) => <strong className="text-[#0f1f39]">{text}</strong>,
        })}
      </>
    );
  }

  return (
    <div className={`${className} rounded-md border border-[#0f1f39]/25 bg-white px-3 py-2.5 text-[#000]`}>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 text-[11px] font-extrabold uppercase tracking-[0.06em]">
          {copy.christmas} <span className="text-[#0f1f39]">{copy.special}</span>
        </span>
        {TIERS.map((tier) => {
          const isActive = activeTier?.take === tier.take;
          return (
            <span
              key={tier.take}
              className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${isActive ? "bg-[#0f1f39] text-white" : "bg-[#0f1f39]/[0.07] text-[#0f1f39]"}`}
            >
              {t("shirtOfferTier", { take: tier.take, pay: tier.pay })}
            </span>
          );
        })}
      </div>
      <p className="mt-1.5 text-[12px] leading-snug text-[#000]/70" aria-live="polite">
        {message} · <span aria-hidden="true">🎁</span> {copy.freeKeyringAlt}
      </p>
      {christmasNote && (
        <p className="mt-1 text-[12px] leading-snug text-[#0f1f39]">
          <span aria-hidden="true">🎄</span> {christmasNote}
        </p>
      )}
    </div>
  );
}
