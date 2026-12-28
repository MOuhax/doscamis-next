"use client";

import { useTranslations } from "use-intl";
import { useCopy, usePrice } from "@/i18n/client";
import { BLACK_FRIDAY_TIERS } from "@/lib/blackFriday";
import type { BundlePreview } from "@/lib/shirtBundle";

export default function BlackFridayOffer({ preview }: {
  preview: BundlePreview;
}) {
  const copy = useCopy();
  const format = usePrice();
  const t = useTranslations();
  const { active, target, saving, missing } = preview;

  return (
    <section aria-label={copy.offerTiers} className="mt-3 overflow-hidden rounded-xl border border-gray-3 bg-white text-ink">
      <ul className="grid grid-cols-3 gap-1 px-1.5 pt-1.5">
        {BLACK_FRIDAY_TIERS.map(({ take, pay }) => {
          const reached = active?.take === take;
          return (
            <li key={take} className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 ${reached ? "bg-[#eef1f5]" : target?.take === take ? "ring-1 ring-inset ring-gray-3" : ""}`}>
              <strong className="font-body text-[17px] font-black italic leading-5 tracking-tight min-[380px]:text-xl">
                {reached && <span aria-hidden="true" className="mr-0.5 text-xs">✓</span>}{take}×{pay}
              </strong>
              <span className="text-[10px] font-semibold min-[380px]:text-[11px]">{t("bundleFree", { count: take - pay })}</span>
            </li>
          );
        })}
      </ul>
      <div className="flex min-h-9 items-center px-3 text-xs">
        <p aria-live="polite" className="py-1 font-medium">
          {target
            ? t("bundleProgress", { count: missing, ...target })
            : saving > 0 ? t("bundleSave", { amount: format(saving) }) : t("bundleBeyond", { count: missing })}
        </p>
      </div>
    </section>
  );
}
