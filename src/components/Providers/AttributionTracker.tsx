"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { captureAttribution } from "@/lib/attribution";
import { CONSENT_EVENT, hasMarketingConsent, type ConsentStatus } from "@/lib/consent";

export default function AttributionTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (hasMarketingConsent()) captureAttribution();
    const onChange = (e: Event) => {
      if ((e as CustomEvent<ConsentStatus>).detail === "accepted") {
        captureAttribution();
      }
    };
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, [pathname, searchParams]);

  return null;
}
