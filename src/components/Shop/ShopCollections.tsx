"use client";
import { useCopy } from "@/i18n/client";

import { useId, useState } from "react";

export type CollectionCard = { slug: string; title: string; count: number };

type Props = {
  collections: CollectionCard[];
  total: number;
  selected: string;
  onChange: (slug: string) => void;
};

// Collapsible row of text pills; swipes sideways on phones
export default function ShopCollections({ collections, total, selected, onChange }: Props) {
  const copy = useCopy();
  const [open, setOpen] = useState(true);
  const panelId = useId();
  const cards = [{ slug: "", title: copy.allAlt, count: total }, ...collections];
  const selectedTitle = cards.find((card) => card.slug === selected)?.title ?? copy.allAlt;

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="mb-2 flex w-full items-center gap-2 py-1 text-left sm:mb-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
      >
        <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink sm:text-sm sm:tracking-wide">{copy.collections}</span>
        {/* Collapsed, the header still says what is selected */}
        {!open && <span className="truncate text-sm text-slate">· {selectedTitle}</span>}
        <svg
          className={`ml-auto h-4 w-4 shrink-0 text-slate transition-transform ${open ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 7.5l5 5 5-5" />
        </svg>
      </button>

      <div id={panelId} hidden={!open} className="relative -mx-4 sm:mx-0">
        <div
          role="radiogroup"
          aria-label={copy.collection}
          className="flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-2 pt-1 [scrollbar-width:none] sm:scroll-px-1 sm:px-1 [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card) => {
            const active = card.slug === selected;
            return (
              <button
                key={card.slug || "all"}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange(card.slug)}
                className={`inline-flex shrink-0 snap-start items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2 text-xs uppercase tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 ${
                  active
                    ? "border-ink bg-ink font-bold text-white"
                    : "border-gray-3 bg-white font-semibold text-slate hover:border-gray-5"
                }`}
              >
                {card.title}
                <span className={active ? "text-white/70" : "text-gray-5"}>{card.count}</span>
              </button>
            );
          })}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white" aria-hidden="true" />
      </div>
    </div>
  );
}
