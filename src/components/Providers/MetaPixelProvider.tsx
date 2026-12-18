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

// Meta and TikTok pixels run for every visitor (not gated by the cookie banner).
export default function MetaPixelProvider() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // PageView on load and on every route change (client + server, same
  // eventId so Meta deduplicates).
  useEffect(() => {
    loadPixel();
    const eventId = generateEventId();
    trackPageView(eventId);
    sendServerEvent("PageView", eventId);
    trackTikTokPageView();
  }, [pathname, searchParams]);

  return null;
}
