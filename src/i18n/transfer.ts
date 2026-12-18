"use client";

import { useEffect, useRef } from "react";

const eventName = "2tskits:language-switch";
const storageKey = "2tskits:language-transfer";

// Locale layouts have different document languages, so switching loads a new
// document. Only save a draft on an explicit switch, in the current tab.
export function prepareSwitch(destination: string) {
  window.dispatchEvent(new CustomEvent(eventName, { detail: destination }));
}

export function useLanguageTransfer<T>(key: string, state: T, restore: (data: T) => void) {
  const latest = useRef({ state, restore });
  useEffect(() => {
    latest.current = { state, restore };
  }, [state, restore]);

  useEffect(() => {
    const onSwitch = (event: Event) => {
      const destination = (event as CustomEvent<string>).detail;
      try {
        sessionStorage.setItem(
          storageKey,
          JSON.stringify({
            key,
            destination,
            state: latest.current.state,
            scrollY: window.scrollY,
            expires: Date.now() + 60_000,
          }),
        );
      } catch {
        // Private browsing can disable storage. Navigation should still work.
      }
    };
    window.addEventListener(eventName, onSwitch);
    let frame: number | undefined;
    try {
      const raw = sessionStorage.getItem(storageKey);
      if (raw) {
        sessionStorage.removeItem(storageKey);
        const saved = JSON.parse(raw);
        if (saved.key === key && saved.destination === location.pathname && saved.expires > Date.now()) {
          latest.current.restore(saved.state);
          if (!location.hash && Number.isFinite(saved.scrollY)) {
            frame = requestAnimationFrame(() => window.scrollTo({ top: saved.scrollY, behavior: "instant" }));
          }
        }
      }
    } catch {
      // Ignore unavailable storage or drafts from an older version.
    }
    return () => {
      window.removeEventListener(eventName, onSwitch);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [key]);
}
