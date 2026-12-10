"use client";

import { useChristmasDeliveryNote } from "@/hooks/usePromotionCountdown";

// The saldi have no end date, so only the Christmas delivery note is left here
export default function OfferCountdown() {
  const christmasNote = useChristmasDeliveryNote();
  if (!christmasNote) return null;

  return (
    <p className="px-4 py-5 text-center font-product text-[12px] font-semibold text-[#000]">
      <span aria-hidden="true">🎄</span> {christmasNote}
    </p>
  );
}
