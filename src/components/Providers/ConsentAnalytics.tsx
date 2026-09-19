"use client";

import { useEffect, useState } from "react";
import { GoogleAnalytics, GoogleTagManager } from "@next/third-parties/google";
import {
  CONSENT_EVENT,
  hasMarketingConsent,
  type ConsentStatus,
} from "@/lib/consent";

type Props = {
  gaId?: string;
  gtmId?: string;
};

/**
 * Renders GA/GTM only after the visitor accepts marketing cookies.
 * No tracking fires before consent (ePrivacy/GDPR).
 */
export default function ConsentAnalytics({ gaId, gtmId }: Props) {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    setConsented(hasMarketingConsent());
    const onChange = (e: Event) => {
      setConsented((e as CustomEvent<ConsentStatus>).detail === "accepted");
    };
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  if (!consented) return null;

  return (
    <>
      {gtmId ? <GoogleTagManager gtmId={gtmId} /> : null}
      {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
    </>
  );
}
