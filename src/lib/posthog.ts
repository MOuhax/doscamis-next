import posthog from "posthog-js";
import { hasMarketingConsent } from "@/lib/consent";

type PendingEvent = [string, Record<string, unknown> | undefined];

// Events fired before PostHogAnalytics has initialised (e.g. a product page
// view on the landing page — child effects run before the layout's).
const pending: PendingEvent[] = [];

/**
 * Fire a PostHog event. Before PostHog is loaded, events from visitors who
 * accepted cookies are queued and flushed on init; others are dropped.
 */
export function captureEvent(
  event: string,
  properties?: Record<string, unknown>
): void {
  if (typeof window === "undefined") return;
  if (posthog.__loaded) {
    posthog.capture(event, properties);
  } else if (hasMarketingConsent() && pending.length < 50) {
    pending.push([event, properties]);
  }
}

export function flushPendingEvents(): void {
  while (pending.length) {
    const [event, properties] = pending.shift()!;
    posthog.capture(event, properties);
  }
}
