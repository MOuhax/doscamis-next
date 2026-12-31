"use client";

import { useEffect, useRef, useState } from "react";
import { Link, useCopy } from "@/i18n/client";
import type { MenuGroup, MenuItem, MenuTeams } from "./types";
import { ChevronDown, CloseIcon } from "./icons";
import { GroupLinks, TeamFinder } from "./MenuParts";
import { trackMenuOpen, trackMenuSelection } from "./menuAnalytics";

type Props = {
  onClose: () => void;
  menuData: MenuItem[];
  teams: MenuTeams;
  help: MenuGroup;
};

export default function MobileMenu({ onClose, menuData, teams, help }: Props) {
  const copy = useCopy();
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const panel = dialog.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.showModal();
    return () => {
      panel.close();
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={copy.navMain}
      onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      className="mobile-menu-container m-0 ml-auto h-dvh max-h-dvh w-full max-w-[400px] overflow-y-auto overscroll-contain bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/50"
    >
      <nav aria-label={copy.navMain} className="min-h-full px-4 pb-6" onClickCapture={event => trackMenuSelection(event, "mobile")}>
        <div className="flex min-h-16 items-center justify-between gap-2" data-section="shop">
          <Link href="/shop" onClick={onClose} className="flex min-h-11 items-center gap-3">
            <span className="text-lg font-extrabold tracking-tight uppercase">{menuData[0].title}</span>
            <span className="text-sm font-medium text-slate">{copy.navAllShirts} →</span>
          </Link>
          <button type="button" className="grid h-11 w-11 place-items-center rounded-full bg-gray-2" aria-label={copy.closeMenu} onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        <TeamFinder teams={teams} close={onClose}>
          <div className="mb-3 grid grid-cols-2 gap-2" data-section="collections">
            {menuData.map(item => "path" in item && item.path !== "/shop" && (
              <Link key={item.path} href={item.path} prefetch={false} onClick={onClose}
                className={`flex min-h-12 items-center justify-center rounded-xl px-2 text-center text-sm font-bold last:odd:col-span-2 ${item.featured ? "border-2 border-[#b91c1c] bg-white text-ink" : "bg-gray-2 text-ink"}`}>
                {item.title}
              </Link>
            ))}
          </div>
          {menuData.map(item => {
            if (!("group" in item)) return null;
            const open = expanded === item.group;
            return (
              <div key={item.group} className="border-b border-gray-3" data-section={item.group}>
                <button type="button" aria-expanded={open} aria-controls={`mobile-${item.group}`}
                  onClick={() => {
                    if (!open) trackMenuOpen("mobile", item.group);
                    setExpanded(open ? null : item.group);
                  }}
                  className="flex min-h-[50px] w-full items-center justify-between gap-2 text-left text-sm font-semibold">
                  {item.title}
                  <span className={open ? "rotate-180" : ""}><ChevronDown /></span>
                </button>
                <div hidden={!open} id={`mobile-${item.group}`} className="pb-2">
                  <GroupLinks item={item} teams={teams} close={onClose} />
                </div>
              </div>
            );
          })}
          <div className="flex items-center justify-between gap-3 pt-1 text-sm font-medium text-slate" data-section="help">
            {help.submenu.map(item => (
              <Link key={item.path} href={item.path} prefetch={false} onClick={onClose} className="flex min-h-11 items-center px-1">
                {item.title}
              </Link>
            ))}
          </div>
        </TeamFinder>
      </nav>
    </dialog>
  );
}
