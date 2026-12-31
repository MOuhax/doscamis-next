"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Link, useCopy } from "@/i18n/client";
import { unprefixedPath } from "@/i18n/routes";
import { ChevronDown } from "./icons";
import { GroupLinks, TeamFinder } from "./MenuParts";
import { trackMenuOpen, trackMenuSelection } from "./menuAnalytics";
import type { MenuGroup, MenuItem, MenuTeams } from "./types";

type Props = { menuData: MenuItem[]; teams: MenuTeams; help: MenuGroup };

export default function DesktopMenu({ menuData, teams, help }: Props) {
  const copy = useCopy();
  const path = unprefixedPath(usePathname());
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const pinned = useRef(false);

  function close() {
    pinned.current = false;
    setActive(null);
  }

  useEffect(() => {
    if (!active) return;
    const outside = (event: PointerEvent) => {
      if (!nav.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", outside);
    // Disregard brief pointer passes across the navigation.
    const timer = window.setTimeout(() => trackMenuOpen("desktop", active), 250);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerdown", outside);
    };
  }, [active]);

  return (
    <nav ref={nav} aria-label={copy.navMain} className="w-full"
      onClickCapture={event => trackMenuSelection(event, "desktop")}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
      onKeyDown={event => {
        if (event.key !== "Escape" || !active) return;
        nav.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
        close();
      }}
      onPointerLeave={() => { if (!pinned.current) close(); }}
    >
      <ul className="flex items-center justify-center gap-x-2 whitespace-nowrap text-xs min-[1440px]:gap-x-4 min-[1440px]:text-[13px] font-semibold">
        {[...menuData, help].map(item => {
          if ("path" in item) return (
            <li key={item.path} onPointerEnter={close} onFocus={close}>
              <Link href={item.path} onClick={close} prefetch={false} aria-current={path === item.path ? "page" : undefined}
                className={`block py-4 uppercase underline-offset-4 hover:underline aria-[current=page]:underline ${item.featured ? "font-bold text-[#b91c1c]" : "text-ink"}`}>
                {item.title}
              </Link>
            </li>
          );
          const open = active === item.group;
          const isTeams = item.group === "teams";
          const current = item.submenu.some(link => link.path === path) || (isTeams && path.startsWith("/squadre"));
          return (
            <li key={item.group} className="relative" data-section={item.group}
              onPointerEnter={event => {
                if (event.pointerType === "mouse" && !pinned.current) setActive(item.group);
              }}
              onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}
            >
              <button type="button" aria-expanded={open} aria-controls={`desktop-${item.group}`}
                onClick={() => {
                  if (open && pinned.current) return close();
                  pinned.current = true;
                  setActive(item.group);
                }}
                className={`flex min-h-12 items-center gap-0.5 uppercase underline-offset-4 hover:underline ${current ? "underline" : ""} ${item.group === "help" ? "text-slate" : "text-ink"}`}
              >
                {item.title}
                <span className={open ? "rotate-180" : ""}><ChevronDown /></span>
              </button>
              <div id={`desktop-${item.group}`} hidden={!open}
                className={`absolute top-full z-50 max-h-[calc(100dvh-108px)] overflow-y-auto overscroll-contain rounded-2xl border border-gray-3 bg-white text-ink shadow-xl ${isTeams ? "left-1/2 w-[430px] -translate-x-1/2 p-4" : "right-0 min-w-[220px] p-2"}`}
                onFocus={() => { pinned.current = true; }}
              >
                {isTeams ? open && (
                  <TeamFinder teams={teams} close={close}>
                    <GroupLinks item={item} teams={teams} close={close} />
                  </TeamFinder>
                ) : <GroupLinks item={item} teams={teams} close={close} />}
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
