"use client";
import { useCopy, useCatalogue } from "@/i18n/client";

import Image from "next/image";
import { getClubLogo } from "@/utils/clubs";

type Props = {
  clubs: { name: string; count: number }[];
  total: number;
  selected: string | null;
  onChange: (club: string | null) => void;
  // Wrap onto several rows on desktop instead of scrolling
  wrapOnDesktop?: boolean;
};

// Row of club crests; swipes sideways on phones
export default function ClubRail({ clubs, total, selected, onChange, wrapOnDesktop = true }: Props) {
  const copy = useCopy();
  const catalogue = useCatalogue();
  return (
    <div className="relative -mx-4 sm:mx-0">
      <div
        role="radiogroup"
        aria-label={copy.team}
        className={`flex snap-x scroll-px-3 gap-1 overflow-x-auto px-3 pb-1 pt-1 [scrollbar-width:none] sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden ${
          wrapOnDesktop ? "lg:flex-wrap lg:overflow-visible" : ""
        }`}
      >
        {[{ name: null, count: total }, ...clubs].map((option) => {
          const active = option.name === selected;
          const fullName = catalogue(option.name ?? copy.allTeamsAlt);
          const logo = option.name ? getClubLogo(option.name) : undefined;
          return (
            <button
              key={fullName}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${fullName} (${option.count})`}
              title={`${fullName} · ${option.count}`}
              onClick={() => onChange(option.name)}
              className="group flex w-[68px] shrink-0 snap-start flex-col items-center gap-1.5 rounded-xl py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric"
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-full bg-white transition-shadow ${
                  active ? "ring-2 ring-ink ring-offset-2" : "ring-1 ring-gray-3 group-hover:ring-gray-5"
                }`}
              >
                {logo ? (
                  <Image src={logo} alt="" width={40} height={40} className="h-10 w-10 object-contain" />
                ) : option.name ? (
                  <span className="text-xs font-bold uppercase tracking-wide text-slate">
                    {option.name.slice(0, 3)}
                  </span>
                ) : (
                  // "All clubs": four dots standing in for the crest grid
                  <svg className="h-5 w-5 text-ink" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <circle cx="5" cy="5" r="3" />
                    <circle cx="15" cy="5" r="3" />
                    <circle cx="5" cy="15" r="3" />
                    <circle cx="15" cy="15" r="3" />
                  </svg>
                )}
              </span>
              <span
                className={`max-w-full truncate text-[11px] leading-none ${
                  active ? "font-bold text-ink" : "font-medium text-slate"
                }`}
              >
                {catalogue(option.name ?? copy.all)}
              </span>
            </button>
          );
        })}
      </div>
      {/* Fade hints that the row scrolls */}
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white ${wrapOnDesktop ? "lg:hidden" : ""}`}
        aria-hidden="true"
      />
    </div>
  );
}
