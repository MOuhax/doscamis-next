"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  trackPageView,
  sendServerEvent,
  generateEventId,
  loadPixel,
} from "@/lib/meta-pixel";
import { trackTikTokPageView } from "@/lib/tiktok-pixel";
import { onConsentedView } from "@/lib/consent";

export default function MetaPixelProvider() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // PageView on load and on every route change (client + server, same
  // eventId so Meta deduplicates).
  useEffect(() => onConsentedView(() => {
    loadPixel();
    const eventId = generateEventId();
    trackPageView(eventId);
    sendServerEvent("PageView", eventId);
    trackTikTokPageView();
  }), [pathname, searchParams]);

  return null;
}
