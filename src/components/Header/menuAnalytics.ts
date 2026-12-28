import type { MouseEvent } from "react";
import { trackGAEvent } from "@/lib/ga";

type Layout = "mobile" | "desktop";

export function trackMenuOpen(layout: Layout, section: string) {
  trackGAEvent("menu_open", { menu_layout: layout, menu_section: section, language: document.documentElement.lang });
}

// Only links from the catalogue are measured. Never send the typed query.
export function trackMenuSelection(event: MouseEvent<HTMLElement>, layout: Layout) {
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link) return;
  const section = link.closest("[data-section]") ?? event.currentTarget;
  trackGAEvent("menu_select", {
    menu_layout: layout,
    menu_section: section.getAttribute("data-section") ?? "main",
    menu_position: Array.from(section.querySelectorAll("a")).indexOf(link) + 1,
    destination: link.getAttribute("href"),
    language: document.documentElement.lang,
  });
}
