"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  trackPageView,
  sendServerEvent,
  generateEventId,
  loadPixel,
  flushPendingEvents,
  clearPendingEvents,
} from "@/lib/meta-pixel";
import { CONSENT_EVENT, hasMarketingConsent, type ConsentStatus } from "@/lib/consent";

export default function MetaPixelProvider() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    setConsented(hasMarketingConsent());
    const onChange = (e: Event) => {
      const status = (e as CustomEvent<ConsentStatus>).detail;
      if (status === "rejected") clearPendingEvents();
      setConsented(status === "accepted");
    };
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  // PageView on first consent and on every route change (client + server,
  // same eventId so Meta deduplicates), then send anything held pre-consent.
  useEffect(() => {
    if (!consented) return;
    loadPixel();
    const eventId = generateEventId();
    trackPageView(eventId);
    sendServerEvent("PageView", eventId);
    flushPendingEvents();
  }, [pathname, searchParams, consented]);

  return null;
}
