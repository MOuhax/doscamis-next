"use client";

import { useCallback, useEffect, useRef } from "react";
import { trackGAEvent } from "@/lib/ga";
import { CONSENT_EVENT, hasMarketingConsent } from "@/lib/consent";
import type { ProductCard } from "@/lib/productCard";

export type Listing = { id: string; index: number };

// An off-screen card in a horizontal shelf isn't a product impression.
// Keep the same item id as the product page's GA4 view_item.
export function useListingAnalytics(item: ProductCard, listing?: Listing) {
  const ref = useRef<HTMLElement>(null);
  const list = listing?.id;
  const index = listing?.index;
  const { id, title, price, discountedPrice } = item;
  const track = useCallback((event: "select_item" | "view_item_list") => {
    if (!list) return;
    trackGAEvent(event, {
      item_list_id: list,
      currency: "EUR",
      items: [{ item_id: id, item_name: title, price: discountedPrice ?? price, item_list_id: list, index }],
    });
  }, [list, index, id, title, price, discountedPrice]);

  useEffect(() => {
    const card = ref.current;
    if (!list || !card || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.intersectionRatio >= 0.5) && hasMarketingConsent()) {
        track("view_item_list");
        observer.disconnect();
        window.removeEventListener(CONSENT_EVENT, observe);
      }
    }, { threshold: 0.5 });
    function observe() {
      if (card && hasMarketingConsent()) observer.observe(card);
    }
    observe();
    window.addEventListener(CONSENT_EVENT, observe);
    return () => {
      observer.disconnect();
      window.removeEventListener(CONSENT_EVENT, observe);
    };
  }, [list, track]);

  return { ref, onSelect: listing ? () => track("select_item") : undefined };
}
