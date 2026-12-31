"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { Link, useCatalogue, useCopy } from "@/i18n/client";
import { getTeamDisplayName } from "@/lib/teamSeo";
import { getClubSlug } from "@/utils/clubs";
import { getFilterTeam, getTeamIcon } from "@/utils/filterTeams";
import { KIDS_CATEGORY_SLUG } from "@/utils/kids";
import { SPAIN_COLLECTION, SPAIN_TEAM } from "@/utils/shopCollections";
import { SearchIcon } from "./icons";
import type { MenuGroup, MenuTeams } from "./types";

function teamPath(name: string, teams: MenuTeams) {
  if (name === SPAIN_TEAM) return `/categories/${SPAIN_COLLECTION}`;
  const slug = getClubSlug(name);
  if (slug) return `/squadre/${slug}`;
  const category = teams.kidsOnly.includes(name) ? KIDS_CATEGORY_SLUG : "nazionali";
  return `/categories/${category}?squadra=${encodeURIComponent(name.toLowerCase())}`;
}

function Badge({ name }: { name: string }) {
  const src = getTeamIcon(name);
  return src ? <Image src={src} width={30} height={30} alt="" unoptimized className="h-[30px] w-[30px] object-contain" /> : null;
}

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

type FinderProps = { teams: MenuTeams; children: ReactNode; close: () => void };

export function TeamFinder({ teams, children, close }: FinderProps) {
  const copy = useCopy();
  const catalogue = useCatalogue();
  const [query, setQuery] = useState("");
  const results = useRef<HTMLDivElement>(null);
  const term = normalize(query);
  const alias = term && getFilterTeam(term);
  const label = (name: string) => catalogue(getTeamDisplayName(name));
  const matches = term ? [...teams.clubs, ...teams.countries]
    .filter(name => name === alias || normalize(`${name} ${label(name)} ${getClubSlug(name) ?? ""}`).includes(term))
    .sort((a, b) => Number(b === alias) - Number(a === alias) ||
      Number(normalize(label(b)).startsWith(term)) - Number(normalize(label(a)).startsWith(term)) ||
      label(a).localeCompare(label(b))) : [];

  return (
    <>
      <div className="flex items-center gap-2.5 rounded-xl border border-gray-3 px-3 text-slate focus-within:ring-2 focus-within:ring-electric [&>svg]:h-5 [&>svg]:w-5">
        <SearchIcon />
        <input
          type="search"
          aria-label={copy.searchTeams}
          placeholder={copy.searchTeams}
          autoComplete="off"
          className="h-11 min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-base font-normal text-ink outline-none placeholder:text-slate focus:ring-0"
          value={query}
          onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter" && matches.length) {
              event.preventDefault();
              results.current?.querySelector("a")?.click();
            }
            if (event.key === "Escape" && query) {
              event.stopPropagation();
              event.preventDefault();
              setQuery("");
            }
          }}
        />
        {query && (
          <button type="button" aria-label={copy.clearTeamSearch} className="-mr-3 grid h-11 w-11 place-items-center text-xl"
            onClick={event => {
              setQuery("");
              event.currentTarget.parentElement?.querySelector("input")?.focus();
            }}>×</button>
        )}
      </div>
      {term ? (
        <div ref={results} aria-live="polite" className="mt-2" data-section="team_search">
          {!matches.length && <p className="p-3 text-sm text-slate">{copy.noTeamsFound}</p>}
          {matches.map(name => (
            <Link key={name} href={teamPath(name, teams)} prefetch={false} onClick={close}
              className="flex min-h-12 items-center gap-3 rounded-lg px-2 py-1.5 text-sm font-medium hover:bg-gray-2 focus-visible:bg-gray-2">
              <Badge name={name} />
              <span className="flex-1">{label(name)}</span>
              {teams.kidsOnly.includes(name) && <span className="text-xs text-slate">{copy.kids}</span>}
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      ) : (
        <>
          <div className="my-4 grid grid-cols-5 gap-1" data-section="featured_clubs">
            {teams.clubs.slice(0, 5).map(name => (
              <Link key={name} href={teamPath(name, teams)} prefetch={false} onClick={close} aria-label={label(name)}
                className="group flex min-w-0 flex-col items-center gap-1.5 text-[11px] font-semibold">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-gray-3 transition-colors group-hover:border-ink">
                  <Badge name={name} />
                </span>
                <span className="max-w-full truncate">{catalogue(name)}</span>
              </Link>
            ))}
          </div>
          {children}
        </>
      )}
    </>
  );
}

export function GroupLinks({ item, teams, close }: { item: MenuGroup; teams: MenuTeams; close: () => void }) {
  const copy = useCopy();
  const catalogue = useCatalogue();
  const links = item.group === "teams"
    ? [
        { title: copy.allTeamsAlt, path: "/squadre" },
        ...teams.clubs.slice(5, 8).map(name => ({ title: catalogue(getTeamDisplayName(name)), path: teamPath(name, teams) })),
        ...item.submenu,
      ] : item.submenu;
  return (
    <div className={item.group === "teams" ? "grid grid-cols-2 gap-x-2 border-t border-gray-3 pt-1" : "grid grid-cols-1"}>
      {links.map(link => (
        <Link key={link.path} href={link.path} prefetch={false} onClick={close}
          className="flex min-h-11 items-center rounded-lg px-2.5 py-2 text-sm font-medium text-slate hover:bg-gray-2 hover:text-ink focus-visible:bg-gray-2 xl:min-h-10">
          {link.title}
        </Link>
      ))}
    </div>
  );
}
