"use client";

import Image from "next/image";
import { useState } from "react";
import { formatPrice } from "@/utils/formatePrice";
import {
  MAX_PATCHES_PER_ITEM,
  PATCH_CATEGORIES,
  PATCH_PRICE,
  type ProductPatch,
} from "@/lib/patches";

type PatchSelectorProps = {
  selected: ProductPatch[];
  onChange: (patches: ProductPatch[]) => void;
};

export default function PatchSelector({ selected, onChange }: PatchSelectorProps) {
  const [enabled, setPatchEnabled] = useState(selected.length > 0);
  const selectedSlugs = new Set(selected.map((patch) => patch.slug));

  function setEnabled(nextEnabled: boolean) {
    setPatchEnabled(nextEnabled);
    if (!nextEnabled) onChange([]);
  }

  function togglePatch(patch: ProductPatch) {
    if (selectedSlugs.has(patch.slug)) {
      onChange(selected.filter((item) => item.slug !== patch.slug));
      return;
    }
    if (selected.length < MAX_PATCHES_PER_ITEM) onChange([...selected, patch]);
  }

  return (
    <section className="mt-5 rounded-lg border border-[#d0d5dd] bg-white" aria-labelledby="patch-title">
      <div className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="patch-title" className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#1D2939]">Patch</h2>
            <p className="mt-1 text-[13px] text-[#667085]">Aggiungi le patch ufficiali alla tua maglia.</p>
          </div>
          {selected.length > 0 && (
            <span className="rounded-full bg-[#fff1f2] px-2.5 py-1 text-[11px] font-bold text-[#e11d48]">
              {selected.length} {selected.length === 1 ? "selezionata" : "selezionate"}
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Aggiungere patch">
          <button
            type="button"
            role="radio"
            aria-checked={enabled}
            onClick={() => setEnabled(true)}
            className={`rounded border px-3 py-2 text-[12px] font-bold transition ${enabled ? "border-[#e11d48] bg-[#fff1f2] text-[#e11d48]" : "border-[#d0d5dd] text-[#475467] hover:border-[#98a2b3]"}`}
          >
            SÌ (+{formatPrice(PATCH_PRICE)} cad.)
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={!enabled}
            onClick={() => setEnabled(false)}
            className={`rounded border px-3 py-2 text-[12px] font-bold transition ${!enabled ? "border-[#1D2939] bg-[#1D2939] text-white" : "border-[#d0d5dd] text-[#475467] hover:border-[#98a2b3]"}`}
          >
            NO
          </button>
        </div>
      </div>

      {enabled && (
        <div className="border-t border-[#eaecf0] px-4 pb-4">
          <p className="py-3 text-[12px] text-[#667085]">Seleziona una o più patch. Il prezzo si applica a ogni maglia.</p>
          <div className="space-y-2">
            {PATCH_CATEGORIES.map((category, categoryIndex) => (
              <details key={category.title} open={categoryIndex === 0} className="group border border-[#eaecf0]">
                <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-3 text-[12px] font-bold tracking-[0.04em] text-[#1D2939] marker:hidden [&::-webkit-details-marker]:hidden">
                  {category.title}
                  <span aria-hidden="true" className="text-lg leading-none transition group-open:rotate-45">+</span>
                </summary>
                <div className="grid grid-cols-3 gap-2 border-t border-[#eaecf0] p-2 sm:grid-cols-4">
                  {category.patches.map((patch) => {
                    const isSelected = selectedSlugs.has(patch.slug);
                    const limitReached = !isSelected && selected.length >= MAX_PATCHES_PER_ITEM;
                    return (
                      <button
                        key={patch.slug}
                        type="button"
                        onClick={() => togglePatch(patch)}
                        disabled={limitReached}
                        aria-pressed={isSelected}
                        title={`${patch.label} (+${formatPrice(PATCH_PRICE)})`}
                        className={`relative rounded border p-2 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${isSelected ? "border-[#e11d48] bg-[#fff1f2] ring-1 ring-[#e11d48]" : "border-[#eaecf0] hover:border-[#98a2b3]"}`}
                      >
                        <span className="relative block aspect-square w-full overflow-hidden rounded bg-white">
                          <Image src={patch.image} alt={patch.label} fill sizes="(max-width: 640px) 25vw, 100px" className="object-contain p-1" />
                        </span>
                        <span className="mt-1.5 block line-clamp-2 text-[10px] font-semibold leading-tight text-[#344054]">{patch.label}</span>
                        {isSelected && <span aria-hidden="true" className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-[#e11d48] text-[11px] font-bold text-white">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </details>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
