"use client";

import { useCatalogue, useCopy } from "@/i18n/client";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
function position(size: string) {
  const index = SIZE_ORDER.indexOf(size.toUpperCase());
  return index === -1 ? SIZE_ORDER.length : index;
}

export function SizeOptions({ sizes, selected, onSelect }: {
  sizes: string[];
  selected: string;
  onSelect: (size: string) => void;
}) {
  const copy = useCopy();
  const catalogue = useCatalogue();
  const age: Record<string, string> = {
    "16": copy.label1634YEARS, "18": copy.label1845YEARS, "20": copy.label2056YEARS,
    "22": copy.label2267YEARS, "24": copy.label2478YEARS, "26": copy.label2689YEARS,
    "28": copy.label281013YEARS,
  };
  return (
    <div role="group" aria-label={copy.size} className="flex flex-wrap gap-1.5">
      {[...sizes].sort((a, b) => position(a) - position(b)).map(size => (
        <button
          key={size}
          type="button"
          onClick={() => onSelect(size)}
          aria-pressed={selected === size}
          className={`min-h-11 min-w-11 flex-1 rounded-lg border px-2 font-semibold transition-colors
            ${age[size] ? "basis-[30%] text-[11px]" : "text-sm"}
            ${selected === size ? "border-ink bg-ink text-white" : "border-[#d0d5dd] bg-white text-ink hover:border-ink"}`}
        >
          {age[size] ?? catalogue(size)}
        </button>
      ))}
    </div>
  );
}

export function Printing({ label, name, number, onName, onNumber }: {
  label?: string;
  name: string;
  number: string;
  onName: (name: string) => void;
  onNumber: (number: string) => void;
}) {
  const copy = useCopy();
  const field = "h-11 min-w-0 rounded-lg border-[#d0d5dd] px-3 text-base placeholder:text-sm placeholder:text-slate focus:border-ink focus:ring-ink";
  return (
    <div className="mt-3">
      <p className="mb-1.5 text-[13px] font-semibold text-ink">
        {label ?? copy.freeShirtPrinting} <span className="ml-1 font-normal text-slate">{copy.optional}</span>
      </p>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-2">
        {/* iOS Chrome autofill can add __gcruniqueid before hydration. */}
        <input type="text" value={name} aria-label={copy.name} onChange={event => onName(event.target.value)}
          suppressHydrationWarning={process.env.NODE_ENV === "development"}
          placeholder={copy.name} className={field} />
        <input type="text" inputMode="numeric" value={number} aria-label={copy.number}
          suppressHydrationWarning={process.env.NODE_ENV === "development"}
          onChange={event => onNumber(event.target.value.replace(/\D/g, "").slice(0, 2))}
          placeholder={copy.number} className={field} />
      </div>
      {(name.trim() || number) && <p className="mt-2 text-xs leading-4 text-slate">{copy.bundlePrintNote}</p>}
    </div>
  );
}
