"use client";

import { useId, useState } from "react";

export type FacetOption = { value: string; label: string; count: number };
export type FacetKey = "seasons" | "kitTypes" | "sizes";

type Props = {
  facets: { key: FacetKey; title: string; options: FacetOption[] }[];
  selected: Record<FacetKey, string[]>;
  onToggle: (key: FacetKey, value: string) => void;
  // The phone sheet already sits behind a tap, so it shows every section up front
  defaultOpen?: boolean;
};

// Stagione / Tipo / Taglia chips in collapsible sections. Counts reflect the other active filters;
// options that would empty the grid are hidden instead of leading to "no results".
export default function ShopFilters({ facets, selected, onToggle, defaultOpen = false }: Props) {
  const idPrefix = useId();
  // Sections start closed, except those already narrowing the grid
  const [open, setOpen] = useState<Set<FacetKey>>(
    () =>
      new Set(
        facets.filter((facet) => defaultOpen || selected[facet.key].length > 0).map((facet) => facet.key)
      )
  );
  const toggleSection = (key: FacetKey) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <div className="divide-y divide-gray-3 border-b border-gray-3">
      {facets
        .map((facet) => ({
          ...facet,
          options: facet.options.filter(
            (option) => option.count > 0 || selected[facet.key].includes(option.value)
          ),
        }))
        .filter((facet) => facet.options.length > 0)
        .map((facet) => (
          <fieldset key={facet.key}>
            <legend className="contents">
              <button
                type="button"
                aria-expanded={open.has(facet.key)}
                aria-controls={`${idPrefix}-${facet.key}`}
                onClick={() => toggleSection(facet.key)}
                className="flex w-full items-center gap-2 py-3.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
              >
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink">{facet.title}</span>
                {selected[facet.key].length > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-bold text-white">
                    {selected[facet.key].length}
                  </span>
                )}
                <svg
                  className={`ml-auto h-4 w-4 shrink-0 text-slate transition-transform ${open.has(facet.key) ? "rotate-180" : ""}`}
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 7.5l5 5 5-5" />
                </svg>
              </button>
            </legend>
            <div id={`${idPrefix}-${facet.key}`} hidden={!open.has(facet.key)} className="flex flex-wrap gap-2 pb-4">
              {facet.options.map((option) => {
                const active = selected[facet.key].includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onToggle(facet.key, option.value)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 lg:min-h-[34px] ${
                      active ? "border-ink bg-ink text-white" : "border-gray-3 bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {option.label}
                    <span className={`text-xs ${active ? "text-white/70" : "text-gray-5"}`}>
                      {option.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
    </div>
  );
}
