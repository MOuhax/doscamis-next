"use client";

import { OPEN_CONSENT_EVENT } from "@/lib/consent";

export default function CookieSettings({ label }: { label: string }) {
  return (
    <button type="button" className="underline underline-offset-4 hover:text-white"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}>
      {label}
    </button>
  );
}
