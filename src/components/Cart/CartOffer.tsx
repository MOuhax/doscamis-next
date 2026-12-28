"use client";

import { useTranslations } from "use-intl";
import { useCopy, usePrice } from "@/i18n/client";
import type { CartItem } from "@/redux/features/cart-slice";
import { getPromotionDiscount, getPromotionProgress } from "@/lib/commerce";
import { offerSteps } from "@/lib/shirtBundle";

const Gift = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S10.5 3 8 3a2 2 0 0 0 0 4h4Zm0 0s1.5-4 4-4a2 2 0 0 1 0 4h-4Z" />
  </svg>
);

// How close the cart is to its next free shirt. It has no product suggestions.
export default function CartOffer({ items, className = "" }: {
  items: CartItem[]; className?: string;
}) {
  const copy = useCopy();
  const t = useTranslations();
  const format = usePrice();
  const { shirtCount, freeShirtCount, shirtsUntilNextFree } = getPromotionProgress(items);
  if (!shirtCount) return null;
  const steps = offerSteps(shirtCount);
  const won = shirtsUntilNextFree === 1;
  const next = steps.findIndex(step => !step.done);
  const saving = getPromotionDiscount(items);

  return (
    <section aria-label={copy.cartOffer} className={className}>
      <div aria-live="polite" className="text-center">
        <p className={`text-[15px] font-bold leading-5 ${won ? "text-[#087451]" : "text-ink"}`}>
          {won ? `🎉 ${copy.cartWon}` : t("cartToGo", { count: shirtsUntilNextFree - 1 })}
        </p>
        <p className="mt-0.5 text-xs leading-4 text-slate">
          {won ? t("cartWonHelp", { count: freeShirtCount + 1 })
            : saving > 0 ? t("cartEarned", { count: freeShirtCount, amount: format(saving) })
            : copy.cartFirstHelp}
        </p>
      </div>

      <ol aria-hidden="true" className="mx-auto mt-3 flex max-w-sm items-center">
        {steps.map(({ done, free }, index) => (
          <li key={index} className={`flex items-center ${index ? "flex-1" : ""}`}>
            {index > 0 && <span className={`h-1 flex-1 transition-colors duration-500 ${done ? "bg-[#087451]" : "bg-gray-3"}`} />}
            <span className={`grid shrink-0 place-items-center rounded-full border-2 text-xs font-bold transition-colors duration-500 ${free ? "size-9" : "size-7"} ${
              done ? "border-[#087451] bg-[#087451] text-white"
                : won && index === next ? "border-[#087451] bg-[#e7f6ef] text-[#087451] motion-safe:animate-pulse"
                : "border-gray-3 bg-white text-slate"
            }`}>
              {free ? <Gift /> : done ? "✓" : index + 1}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
