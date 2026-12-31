"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { GoogleTagManager } from "@next/third-parties/google";
import { CONSENT_EVENT, hasMarketingConsent } from "@/lib/consent";
import { gaId, gtmId, prepareGoogleTracking } from "@/lib/ga";

export default function ConsentAnalytics() {
  const [consented, setConsented] = useState(false);
  useEffect(() => {
    const update = () => {
      prepareGoogleTracking();
      setConsented(hasMarketingConsent());
    };
    update();
    window.addEventListener(CONSENT_EVENT, update);
    return () => window.removeEventListener(CONSENT_EVENT, update);
  }, []);

  if (!consented) return null;
  if (gaId) return <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} />;
  return gtmId ? <GoogleTagManager gtmId={gtmId} /> : null;
}
