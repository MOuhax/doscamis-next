"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useCopy, useCatalogue } from "@/i18n/client";
import { getTeamDisplayName } from "@/lib/teamSeo";
import { getClubSlug } from "@/utils/clubs";
import { getFilterTeam, getTeamIcon } from "@/utils/filterTeams";

type Props = {
  clubs: { name: string; count: number }[];
  total: number;
  selected: string | null;
  onChange: (club: string | null) => void;
};

const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

function Crest({ name }: { name: string | null }) {
  const logo = name && getTeamIcon(name);
  if (logo) return <Image unoptimized src={logo} alt="" width={40} height={40} className="h-8 w-8 shrink-0 object-contain sm:h-10 sm:w-10" />;
  if (name) return <span className="text-xs font-bold uppercase tracking-wide text-slate">{name.slice(0, 3)}</span>;
  return (
    <svg className="h-5 w-5 text-ink" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="5" r="3" />
      <circle cx="15" cy="5" r="3" />
      <circle cx="5" cy="15" r="3" />
      <circle cx="15" cy="15" r="3" />
    </svg>
  );
}

// The rail keeps popular teams within reach. The picker includes every matching team.
export default function ClubRail({ clubs, total, selected, onChange }: Props) {
  const copy = useCopy();
  const catalogue = useCatalogue();
  const rail = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  // A closed dialog doesn't need a second copy of every crest and label.
  const [query, setQuery] = useState<string | null>(null);
  const label = (name: string) => catalogue(getTeamDisplayName(name));
  const find = normalize(query ?? "");
  const alias = find && getFilterTeam(find);
  const results = query === null ? [] : clubs.filter(({ name }) =>
    !find || name === alias || normalize(`${name} ${label(name)} ${getClubSlug(name) ?? ""}`).includes(find)
  ).sort((a, b) => label(a.name).localeCompare(label(b.name)));

  // A selection made in the picker or restored from a link may be far off screen.
  useEffect(() => {
    const row = rail.current;
    const active = row?.querySelector<HTMLElement>('[aria-checked="true"]');
    if (row && active) row.scrollLeft = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
  }, [selected, clubs]);

  function choose(name: string | null) {
    dialog.current?.close();
    onChange(name);
  }

  return (
    <div className="flex items-start gap-1">
      <div
        ref={rail}
        role="radiogroup"
        aria-label={copy.team}
        className="relative flex min-w-0 flex-1 snap-x scroll-px-1 gap-1 overflow-x-auto px-1 pb-1 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {[{ name: null, count: total }, ...clubs].map(({ name, count }, index) => {
          const active = name === selected;
          const fullName = name ? label(name) : copy.allTeamsAlt;
          return (
            <button
              key={name ?? "all"}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              aria-label={`${fullName} (${count})`}
              title={`${fullName} · ${count}`}
              onClick={() => onChange(name)}
              onKeyDown={event => {
                const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1
                  : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
                if (!step) return;
                event.preventDefault();
                const length = clubs.length + 1;
                const next = (index + step + length) % length;
                rail.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
                onChange(next === 0 ? null : clubs[next - 1].name);
              }}
              className="group flex w-14 shrink-0 sm:w-[68px] snap-start flex-col items-center gap-1.5 rounded-xl py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric"
            >
              <span className={`flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-white transition-shadow ${
                active ? "ring-2 ring-ink ring-offset-2" : "ring-1 ring-gray-3 group-hover:ring-gray-5"
              }`}>
                <Crest name={name} />
              </span>
              <span className={`max-w-full truncate text-[11px] leading-none ${active ? "font-bold text-ink" : "font-medium text-slate"}`}>
                {name ? catalogue(name) : copy.all}
              </span>
            </button>
          );
        })}
      </div>
      {clubs.length > 3 && (
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={copy.searchTeams}
          onClick={() => {
            setQuery("");
            dialog.current?.showModal();
            dialog.current?.querySelector("input")?.focus();
          }}
          className="flex w-14 sm:w-16 shrink-0 flex-col items-center gap-1.5 border-l border-gray-3 pt-2 text-ink focus-visible:ring-2 focus-visible:ring-electric"
        >
          <span className="grid h-11 w-11 sm:h-14 sm:w-14 place-items-center rounded-full bg-gray-2 hover:bg-gray-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="7" />
              <path d="m16 16 5 5" strokeLinecap="round" />
            </svg>
          </span>
          <span className="text-[11px] font-semibold leading-none">{copy.search}</span>
        </button>
      )}
      <dialog
        ref={dialog}
        aria-label={copy.allTeamsAlt}
        onClose={() => setQuery(null)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-white p-0 text-ink shadow-xl backdrop:bg-black/50"
      >
        <div className="flex max-h-[80dvh] flex-col p-4 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-bold">{copy.allTeamsAlt}</h2>
            <button type="button" aria-label={copy.close} onClick={() => dialog.current?.close()} className="h-9 w-9 rounded-full bg-gray-2 text-2xl">×</button>
          </div>
          <input
            type="search"
            aria-label={copy.searchTeams}
            placeholder={copy.searchTeams}
            value={query ?? ""}
            onChange={event => setQuery(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Enter" && results.length === 1) {
                event.preventDefault();
                choose(results[0].name);
              }
            }}
            className="mb-3 w-full rounded-lg border border-gray-3 px-3 py-2 text-base focus:ring-2 focus:ring-electric"
          />
          <div className="grid gap-1 overflow-y-auto overscroll-contain sm:grid-cols-2">
            {!find && <button type="button" className="rounded-lg px-3 py-2 text-left font-semibold hover:bg-gray-2 sm:col-span-2" onClick={() => choose(null)}>{copy.allTeamsAlt} ({total})</button>}
            {results.map(({ name, count }) => (
              <button
                key={name}
                type="button"
                aria-pressed={name === selected}
                onClick={() => choose(name)}
                className="flex items-center gap-3 rounded-lg p-2 text-left text-sm hover:bg-gray-2 aria-pressed:bg-gray-2"
              >
                <Crest name={name} />
                <span className="flex-1 font-medium">{label(name)}</span>
                <span className="text-xs text-slate">{count}</span>
              </button>
            ))}
            {query !== null && !results.length && <p role="status" className="py-4 text-slate sm:col-span-2">{copy.noTeamsFound}</p>}
          </div>
        </div>
      </dialog>
    </div>
  );
}
