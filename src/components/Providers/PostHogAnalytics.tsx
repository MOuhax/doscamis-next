"use client";

import { useEffect } from "react";
import type { PostHog } from "posthog-js";
import { CONSENT_EVENT, hasMarketingConsent, type ConsentStatus } from "@/lib/consent";
import { setAnalyticsClient } from "@/lib/posthog";

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const POSTHOG_UI_HOST = process.env.NEXT_PUBLIC_POSTHOG_UI_HOST || "https://us.posthog.com";

// Local development traffic must not pollute production analytics: this
// machine, plus LAN addresses used to open the dev server from a phone
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "0.0.0.0"]);
const PRIVATE_HOST =
  /^(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|169\.254\.\d+\.\d+)$|\.local$/;

const isLocalHost = (hostname: string) => LOCAL_HOSTS.has(hostname) || PRIVATE_HOST.test(hostname);

/**
 * PostHog product analytics + session replay, loaded only after the visitor
 * accepts cookies (same gate as GA). Traffic goes through the /ingest proxy
 * in next.config.js so ad blockers and the CSP don't drop it.
 */
export default function PostHogAnalytics() {
  useEffect(() => {
    if (!POSTHOG_KEY || isLocalHost(window.location.hostname)) return;

    let disposed = false;
    let client: PostHog | undefined;
    const start = async () => {
      const { default: posthog } = await import("posthog-js");
      // Consent can change while the SDK is in flight.
      if (disposed || !hasMarketingConsent()) return;
      if (client) {
        client.opt_in_capturing();
        setAnalyticsClient(client);
        return;
      }
      posthog.init(POSTHOG_KEY, {
        api_host: "/ingest",
        ui_host: POSTHOG_UI_HOST,
        defaults: "2025-05-24",
        person_profiles: "identified_only",
        autocapture: true,
        capture_pageview: "history_change",
        capture_pageleave: true,
        capture_exceptions: true,
        enable_heatmaps: true,
        capture_dead_clicks: true,
        session_recording: {
          maskAllInputs: true,
        },
      });
      client = posthog;
      setAnalyticsClient(posthog);
    };

    const load = () => void start().catch(() => setAnalyticsClient(undefined));
    if (hasMarketingConsent()) load();

    const onChange = (e: Event) => {
      const status = (e as CustomEvent<ConsentStatus>).detail;
      if (status === "accepted") load();
      else {
        setAnalyticsClient(undefined);
        client?.opt_out_capturing();
      }
    };
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => {
      disposed = true;
      window.removeEventListener(CONSENT_EVENT, onChange);
    };
  }, []);

  return null;
}
