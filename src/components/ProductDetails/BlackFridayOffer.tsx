"use client";

import { usePromotionCountdown } from "@/hooks/usePromotionCountdown";
import { formatPrice } from "@/utils/formatePrice";

const TIERS = [
  { take: 3, pay: 2 },
  { take: 5, pay: 3 },
  { take: 7, pay: 4 },
] as const;

const pad = (value: number) => String(value).padStart(2, "0");

export default function BlackFridayOffer({
  unitPrice,
  quantity,
  onSelectQuantity,
}: {
  unitPrice: number;
  quantity: number;
  onSelectQuantity: (quantity: number) => void;
}) {
  const { days, hours, minutes, seconds } = usePromotionCountdown();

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

      <div className="grid grid-cols-3 gap-2 px-4 pt-3" role="group" aria-label="Scegli un'offerta Black Friday">
        {TIERS.map((tier) => {
          const isSelected = quantity === tier.take;
          return (
            <button
              key={tier.take}
              type="button"
              onClick={() => onSelectQuantity(tier.take)}
              aria-pressed={isSelected}
              className={`rounded-md border px-2 py-2.5 text-center transition ${
                isSelected ? "border-[#c6f432] bg-[#c6f432]/15" : "border-white/20 hover:border-white/50"
              }`}
            >
              <span className="block text-[12px] font-bold uppercase leading-tight">
                Prendi {tier.take}
                <br />
                <span className="text-[#c6f432]">paghi {tier.pay}</span>
              </span>
              <span className="mt-1 block text-[11px] text-white/70">
                {formatPrice((unitPrice * tier.pay) / tier.take)}/maglia
              </span>
            </button>
          );
        })}
      </div>

      <p className="px-4 pb-3.5 pt-3 text-[12px] text-white/80">
        <span aria-hidden="true">🎁</span> In regalo il portachiavi della tua squadra · Puoi mixare maglie diverse
      </p>
    </div>
  );
}
