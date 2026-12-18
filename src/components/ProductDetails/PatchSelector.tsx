"use client";
import { usePrice, useCopy, useCatalogue } from "@/i18n/client";

import Image from "next/image";
import { useId, useMemo, useState } from "react";
import {
  MAX_PATCHES_PER_ITEM,
  PATCH_CATEGORIES,
  PATCH_PRICE,
  type ProductPatch,
} from "@/lib/patches";
import { getSuggestedPatches } from "@/lib/patch-suggestions";

type PatchSelectorProps = {
  productTitle: string;
  categoryTitle?: string | null;
  selected: ProductPatch[];
  onChange: (patches: ProductPatch[]) => void;
};

const TOTAL_PATCHES = PATCH_CATEGORIES.reduce((count, category) => count + category.patches.length, 0);

type PatchTileProps = {
  patch: ProductPatch;
  isSelected: boolean;
  disabled: boolean;
  onToggle: (patch: ProductPatch) => void;
};

function PatchTile({ patch, isSelected, disabled, onToggle }: PatchTileProps) {
  const catalogue = useCatalogue();
  const formatPrice = usePrice();
  return (
    <button
      type="button"
      onClick={() => onToggle(patch)}
      disabled={disabled}
      aria-pressed={isSelected}
      aria-label={`${catalogue(patch.label)}, ${formatPrice(PATCH_PRICE)}`}
      className={`group/tile relative flex flex-col rounded-lg border bg-white p-1.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000] disabled:cursor-not-allowed disabled:opacity-40 ${
        isSelected ? "border-[#dc2626] bg-[#fff1f2]" : "border-[#eaecf0] hover:border-[#98a2b3]"
      }`}
    >
      {/* Stitched edge: the selected tile looks sewn on */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[3px] rounded-md border-[1.5px] border-dashed transition ${
          isSelected ? "border-[#dc2626]" : "border-transparent"
        }`}
      />
      <span className="relative block aspect-square w-full overflow-hidden rounded-md bg-white">
        <Image
          src={patch.image}
          alt=""
          fill
          sizes="(max-width: 640px) 22vw, 96px"
          className="object-contain p-1.5 motion-safe:transition-transform motion-safe:group-hover/tile:scale-105"
        />
      </span>
      <span className="mt-1.5 line-clamp-2 min-h-[2.4em] px-0.5 text-[10px] font-semibold uppercase leading-[1.2] tracking-[0.02em] text-[#344054]">
        {catalogue(patch.label)}
      </span>
      <span
        aria-hidden="true"
        className={`absolute right-1 top-1 flex size-5 items-center justify-center rounded-full text-[12px] font-bold leading-none transition ${
          isSelected
            ? "bg-[#dc2626] text-white"
            : "border border-[#d0d5dd] bg-white text-[#475467] group-hover/tile:border-[#000] group-hover/tile:text-[#000]"
        }`}
      >
        {isSelected ? "✓" : "+"}
      </span>
    </button>
  );
}

export default function PatchSelector({ productTitle, categoryTitle, selected, onChange }: PatchSelectorProps) {
  const copy = useCopy();
  const formatPrice = usePrice();
  const catalogue = useCatalogue();
  const baseId = useId();
  const suggestions = useMemo(() => getSuggestedPatches(productTitle, categoryTitle), [productTitle, categoryTitle]);
  const suggestedSlugs = new Set(suggestions.map((patch) => patch.slug));
  const selectedSlugs = new Set(selected.map((patch) => patch.slug));
  const limitReached = selected.length >= MAX_PATCHES_PER_ITEM;

  const [catalogOpen, setCatalogOpen] = useState(() => selected.some((patch) => !suggestedSlugs.has(patch.slug)));
  const [activeCategory, setActiveCategory] = useState(0);

  function togglePatch(patch: ProductPatch) {
    if (selectedSlugs.has(patch.slug)) {
      onChange(selected.filter((item) => item.slug !== patch.slug));
      return;
    }
    if (!limitReached) onChange([...selected, patch]);
  }

  function renderTile(patch: ProductPatch) {
    const isSelected = selectedSlugs.has(patch.slug);
    return (
      <PatchTile
        key={patch.slug}
        patch={patch}
        isSelected={isSelected}
        disabled={!isSelected && limitReached}
        onToggle={togglePatch}
      />
    );
  }

  const category = PATCH_CATEGORIES[activeCategory];
  const catalogId = `${baseId}-catalog`;
  const panelId = `${baseId}-panel`;

  return (
    <section
      className="relative mt-5 rounded-xl border border-[#d0d5dd] bg-white p-1"
      aria-labelledby={`${baseId}-title`}
    >
      {/* The module itself is a patch: a stitched inner border */}
      <div className="rounded-[9px] border-[1.5px] border-dashed border-[#d0d5dd] p-3.5 sm:p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id={`${baseId}-title`} className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#000]">
            Patch
          </h2>
          <span className="shrink-0 text-[12px] font-semibold text-[#dc2626]">+{formatPrice(PATCH_PRICE)} {copy.each}</span>
        </div>
        <p className="mt-1 text-[13px] text-[#667085]">{copy.recommendedForThisShirtTapToAdd}</p>

        <div className="mt-3 grid grid-cols-4 gap-2">{suggestions.map(renderTile)}</div>

        {selected.length > 0 && (
          <div className="mt-3 flex items-center gap-3 rounded-lg bg-[#000] px-3 py-2.5 text-white" aria-live="polite">
            <div className="flex shrink-0 -space-x-2" aria-hidden="true">
              {selected.slice(0, 4).map((patch) => (
                <span key={patch.slug} className="relative size-7 overflow-hidden rounded-full border-2 border-[#000] bg-white">
                  <Image src={patch.image} alt="" fill sizes="28px" className="object-contain p-0.5" />
                </span>
              ))}
            </div>
            <p className="min-w-0 flex-1 text-[12px] leading-tight">
              <span className="font-bold">
                {selected.length} {selected.length === 1 ? copy.patchAdded : copy.patchesAdded}
              </span>
              <span className="text-white/70"> · +{formatPrice(selected.length * PATCH_PRICE)} {copy.perShirt}</span>
            </p>
            <button
              type="button"
              onClick={() => onChange([])}
              className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.04em] text-white/80 underline decoration-1 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {copy.removeAll}
            </button>
          </div>
        )}

        {limitReached && (
          <p className="mt-2 text-[12px] font-medium text-[#b42318]">
            {copy.upTo} {MAX_PATCHES_PER_ITEM} {copy.patchesPerShirtRemoveOneToAddAnother}
          </p>
        )}

        <button
          type="button"
          onClick={() => setCatalogOpen((open) => !open)}
          aria-expanded={catalogOpen}
          aria-controls={catalogId}
          className="mt-3 flex w-full items-center justify-between border-t border-dashed border-[#d0d5dd] pt-3 text-[12px] font-bold uppercase tracking-[0.06em] text-[#000] hover:text-[#dc2626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000]"
        >
          {catalogOpen ? copy.hideCatalogue : `${copy.viewAllPatches} (${TOTAL_PATCHES})`}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={`size-4 motion-safe:transition-transform ${catalogOpen ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {catalogOpen && (
          <div id={catalogId} className="mt-3">
            <div
              role="tablist"
              aria-label={copy.patchCategories}
              className="-mx-3.5 flex gap-1.5 overflow-x-auto px-3.5 pb-1 [scrollbar-width:none] sm:-mx-4 sm:px-4 [&::-webkit-scrollbar]:hidden"
            >
              {PATCH_CATEGORIES.map((item, index) => {
                const isActive = index === activeCategory;
                const selectedInCategory = item.patches.filter((patch) => selectedSlugs.has(patch.slug)).length;
                return (
                  <button
                    key={catalogue(item.title)}
                    type="button"
                    role="tab"
                    id={`${baseId}-tab-${index}`}
                    aria-selected={isActive}
                    aria-controls={panelId}
                    onClick={() => setActiveCategory(index)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.04em] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000] ${
                      isActive
                        ? "border-[#000] bg-[#000] text-white"
                        : "border-[#d0d5dd] text-[#475467] hover:border-[#000]"
                    }`}
                  >
                    {catalogue(item.title)}
                    {selectedInCategory > 0 && (
                      <span
                        className={`flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-4 ${
                          isActive ? "bg-white text-[#000]" : "bg-[#dc2626] text-white"
                        }`}
                      >
                        {selectedInCategory}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div
              id={panelId}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${activeCategory}`}
              className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5"
            >
              {category.patches.map(renderTile)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
