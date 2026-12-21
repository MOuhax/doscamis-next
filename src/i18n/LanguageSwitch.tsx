"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "use-intl";
import { useCopy } from "./client";
import { localeCodes, locales, localPath, unprefixedPath, type Locale } from "./routes";
import { prepareSwitch } from "./transfer";

const preference = "2tskits:language";

function remember(code: Locale) {
  try {
    localStorage.setItem(preference, code);
  } catch {
    // Language links also work without storage.
  }
}

export default function LanguageSwitch({ footer = false }: { footer?: boolean }) {
  const path = usePathname();
  const current = useLocale() as Locale;
  const copy = useCopy();
  // The English campaign has no Italian equivalent.
  const base = path === "/en/europe" ? "/" : unprefixedPath(path);
  const menu = useRef<HTMLDetailsElement>(null);
  const [suggest, setSuggest] = useState(false);

  useEffect(() => {
    const element = menu.current;
    if (!element) return;
    element.open = false;
    if (!footer && path === "/") {
      try {
        const preferred = localStorage.getItem(preference);
        setSuggest(preferred === "en" || (!preferred && navigator.language.split("-")[0] === "en"));
      } catch {
        setSuggest(false);
      }
    }
    const outside = (event: Event) => {
      if (!element.parentElement?.contains(event.target as Node)) {
        element.open = false;
        setSuggest(false);
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [path, footer]);

  if (!localeCodes.some((code) => localPath(base, code) !== path)) return null;

  function switchTo(event: React.MouseEvent<HTMLAnchorElement>, code: Locale) {
    const destination = localPath(base, code);
    event.currentTarget.href = destination + window.location.search + window.location.hash;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    remember(code);
    if (menu.current) menu.current.open = false;
    prepareSwitch(destination);
  }

  return (
    <div className="relative inline-flex items-center">
      <details
        ref={menu}
        className="group/language"
        onKeyDown={(event) => {
          if (event.key === "Escape" && menu.current) {
            menu.current.open = false;
            menu.current.querySelector("summary")?.focus();
          }
        }}
      >
        <summary
          aria-label={copy.changeLanguage + " · " + locales[current].name}
          onClick={() => setSuggest(false)}
          className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center gap-1 rounded-lg px-1 text-xs font-bold focus-visible:outline-2 [&::-webkit-details-marker]:hidden"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden
          >
            <circle cx="12" cy="12" r="9.5" />
            <ellipse cx="12" cy="12" rx="4" ry="9.5" />
            <path d="M2.5 12h19" />
          </svg>
          {footer ? locales[current].name : current.toUpperCase()}
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden
            className="group-open/language:rotate-180"
          >
            <path d="m2 4 4 4 4-4" />
          </svg>
        </summary>
        <div
          className={`absolute z-50 w-44 rounded-xl border border-black/10 bg-white p-1.5 text-left text-sm font-medium text-black shadow-lg ${footer ? "bottom-full left-0 sm:left-auto sm:right-0" : "top-full left-1/2 -translate-x-1/2"}`}
        >
          {localeCodes.map((code) =>
            code === current ? (
              <span
                key={code}
                lang={code}
                aria-current="true"
                className="flex min-h-11 items-center justify-between rounded-lg bg-gray-1 px-3 font-bold"
              >
                {locales[code].name}
                <span aria-hidden className="text-[#b3121f]">
                  ✓
                </span>
              </span>
            ) : (
              <a
                key={code}
                href={localPath(base, code)}
                hrefLang={code}
                lang={code}
                onClick={(event) => switchTo(event, code)}
                className="flex min-h-11 items-center rounded-lg px-3 hover:bg-gray-1 focus-visible:outline-2"
              >
                {locales[code].name}
              </a>
            ),
          )}
        </div>
      </details>
      {suggest && path === "/" && (
        <span
          className="absolute left-1/2 top-full flex -translate-x-1/2 items-center whitespace-nowrap rounded-lg border border-black/10 bg-white pl-3 text-xs font-semibold text-black shadow-lg"
          lang="en"
        >
          <a
            href="/en"
            hrefLang="en"
            onClick={(event) => switchTo(event, "en")}
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            View in English
          </a>
          <button
            type="button"
            aria-label="Dismiss language suggestion"
            className="size-11 text-lg"
            onClick={() => {
              remember(current);
              setSuggest(false);
            }}
          >
            ×
          </button>
        </span>
      )}
    </div>
  );
}
