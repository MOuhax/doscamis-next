"use client";
import { useCopy } from "@/i18n/client";

type Props = {
  options: readonly { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
};

// Phones get one pill over the native picker; wider screens get chips
export default function SortControl({ options, value, onChange }: Props) {
  const copy = useCopy();
  const activeLabel = options.find((o) => o.value === value)?.label;

  return (
    <>
      <label className="relative inline-flex max-w-full items-center gap-1.5 rounded-full border border-gray-3 bg-white py-2 pl-4 pr-3 text-sm text-ink shadow-1 focus-within:border-electric focus-within:ring-2 focus-within:ring-electric/30 lg:hidden">
        <span className="hidden text-slate sm:inline">{copy.sortBy}</span>
        <span className="truncate font-semibold">{activeLabel}</span>
        <svg className="h-4 w-4 shrink-0 text-slate" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 111.08 1.04l-4.25 4.39a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z" clipRule="evenodd" />
        </svg>
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label={copy.sortByAlt}
          className="absolute inset-0 w-full cursor-pointer appearance-none opacity-0"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div role="radiogroup" aria-label={copy.sortByAlt} className="hidden items-center gap-2 lg:flex">
        <span className="mr-1 text-sm text-slate">{copy.sortByAlt}</span>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2 ${
                active
                  ? "border-ink bg-ink text-white"
                  : "border-gray-3 bg-white text-slate hover:border-ink hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </>
  );
}
