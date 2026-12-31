"use client";
import { useLocale } from "use-intl";
import { navigationLabels } from "@/i18n/navigation";
import { Link, useCopy } from "@/i18n/client";

import { useEffect, useState } from "react";
import {
  CONSENT_EVENT,
  OPEN_CONSENT_EVENT,
  getConsentStatus,
  setConsentStatus,
  type ConsentStatus,
} from "@/lib/consent";

export default function CookieConsent() {
  const copy = useCopy();
  const labels = navigationLabels(useLocale());
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!getConsentStatus()) {
      const t = window.setTimeout(() => setVisible(true), 200);
      return () => window.clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<ConsentStatus>).detail;
      if (detail === "accepted" || detail === "rejected") setVisible(false);
    };
    const open = () => setVisible(true);
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => {
      window.removeEventListener(OPEN_CONSENT_EVENT, open);
      window.removeEventListener(CONSENT_EVENT, onChange);
    };
  }, []);

  if (!visible) return null;

  const choose = (status: ConsentStatus) => {
    setConsentStatus(status);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={copy.cookiePolicy}
      className="fixed inset-x-0 bottom-0 z-[9998] px-3 pb-3 sm:px-6 sm:pb-5"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 border border-gray-3 bg-white px-4 py-4 shadow-3 sm:flex-row sm:items-center sm:gap-5 sm:px-6">
        <p className="flex-1 text-xs leading-5 text-slate sm:text-[13px]">
          {copy.weUseEssentialAndMarketingCookiesToImpro}{" "}
          <Link
            href="/privacy-policy"
            className="font-semibold text-charcoal underline underline-offset-2 hover:text-coral-dark"
          >
            {labels["privacy-policy"]}
          </Link>
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => choose("rejected")}
            className="inline-flex flex-1 items-center justify-center border border-charcoal px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal transition-colors hover:bg-charcoal hover:text-white sm:flex-none"
          >
            {copy.decline}
          </button>
          <button
            type="button"
            onClick={() => choose("accepted")}
            className="inline-flex flex-1 items-center justify-center border border-charcoal px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal transition-colors hover:bg-charcoal hover:text-white sm:flex-none"
          >
            {copy.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
