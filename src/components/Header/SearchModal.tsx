"use client";
import { Link, usePrice, useCopy, useCatalogue } from "@/i18n/client";

import { useLocale } from "use-intl";
import algoliasearch, { type SearchIndex } from "algoliasearch";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AlgoliaProductRecord } from "@/lib/algolia";
import { rankHits } from "@/utils/searchRank";
import { trackGAEvent } from "@/lib/ga";
import { captureEvent } from "@/lib/posthog";
import { CloseIcon, SearchIcon } from "./icons";

// Long enough that half-typed words ("juv", "paler") aren't recorded as searches
const SEARCH_SETTLED_MS = 1500;

type SearchModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const copy = useCopy();
  const formatPrice = usePrice();
  const catalogue = useCatalogue();
  const english = useLocale() === "en";
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<AlgoliaProductRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [settled, setSettled] = useState<{ query: string; results: number } | null>(null);
  const lastTracked = useRef("");

  const index = useMemo<SearchIndex | null>(() => {
    const appId = process.env.NEXT_PUBLIC_ALGOLIA_PROJECT_ID;
    const searchKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY;
    const indexName = (english && process.env.NEXT_PUBLIC_ALGOLIA_INDEX_EN) || process.env.NEXT_PUBLIC_ALGOLIA_INDEX;
    if (!appId || !searchKey || !indexName) return null;
    return algoliasearch(appId, searchKey).initIndex(indexName);
  }, [english]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => inputRef.current?.focus(), 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (!isOpen || normalizedQuery.length < 2) {
      setHits([]);
      setIsLoading(false);
      setError("");
      return;
    }
    if (!index) {
      setError(copy.searchIsBeingSetUpPleaseTryAgainShortly);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError("");

    const timer = window.setTimeout(async () => {
      try {
        const response = await index.search<AlgoliaProductRecord>(
          normalizedQuery,
          {
            // Enough to hold every shirt of a big club, so the ranking below can pick from all of them
            hitsPerPage: 100,
            attributesToHighlight: ["title"],
            attributesToSnippet: [],
            attributesToRetrieve: [
              "objectID",
              "title",
              "slug",
              "shortDescription",
              "category",
              "price",
              "discountedPrice",
              "quantity",
              "image",
            ],
          },
        );
        if (!cancelled) {
          setHits(rankHits(normalizedQuery, response.hits).slice(0, 8));
          setSettled({ query: normalizedQuery, results: response.nbHits });
        }
      } catch (searchError) {
        console.error("Algolia search failed", searchError);
        if (!cancelled) setError(copy.searchIsTemporarilyUnavailable);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [index, isOpen, query, copy]);

  // GA4's site-search report reads view_search_results + search_term. A separate event marks the
  // searches with nothing to show, which is the list of shirts worth stocking.
  const trackSearch = useCallback(() => {
    if (!settled) return;
    const term = settled.query.toLowerCase();
    if (term === lastTracked.current) return;
    lastTracked.current = term;
    const params = { search_term: term, results_count: settled.results };
    trackGAEvent("view_search_results", params);
    if (settled.results === 0) trackGAEvent("search_no_results", params);
    captureEvent("site_search", params);
  }, [settled]);

  useEffect(() => {
    if (!isOpen || !settled || settled.query !== query.trim()) return;
    const timer = window.setTimeout(trackSearch, SEARCH_SETTLED_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen, settled, query, trackSearch]);

  if (!isOpen) return null;

  const hasQuery = query.trim().length >= 2;

  return (
    <div
      className="fixed inset-0 z-[70] bg-ink/55 px-3 pt-16 backdrop-blur-sm sm:px-6 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label={copy.searchProducts}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-gray-3 px-4 py-3 sm:px-5">
          <span className="shrink-0 text-slate" aria-hidden="true">
            <SearchIcon />
          </span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.searchShirtsTeamsLeagues}
            className="w-full border-0 bg-transparent p-0 text-base text-ink placeholder:text-gray-5 focus:ring-0 sm:text-lg"
            aria-label={copy.searchProducts}
            autoComplete="off"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate transition hover:bg-gray-2 hover:text-ink"
            aria-label={copy.closeSearch}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="max-h-[min(65vh,580px)] overflow-y-auto p-3 sm:p-4">
          {!hasQuery && (
            <p className="py-10 text-center text-sm text-slate">
              {copy.typeAtLeast2CharactersToSearchTheCatalog}
            </p>
          )}
          {isLoading && (
            <p className="py-10 text-center text-sm text-slate" role="status">
              {copy.searching}
            </p>
          )}
          {!isLoading && error && (
            <p className="py-10 text-center text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          {!isLoading && !error && hasQuery && hits.length === 0 && (
            <p className="py-10 text-center text-sm text-slate">
              {copy.noProductsFoundFor}{query.trim()}".
            </p>
          )}

          {!isLoading && !error && hits.length > 0 && (
            <ul className="space-y-1">
              {hits.map((hit) => {
                const currentPrice = hit.discountedPrice ?? hit.price;
                return (
                  <li key={hit.objectID}>
                    <Link
                      href={`/products/${hit.slug}`}
                      onClick={() => {
                        trackSearch();
                        onClose();
                      }}
                      className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-gray-1 sm:gap-4 sm:p-3"
                    >
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-1">
                        <Image
                          src={hit.image || "/images/no-image.svg"}
                          alt=""
                          fill
                          sizes="64px"
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        {hit.category && (
                          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-gray-5">
                            {catalogue(hit.category)}
                          </p>
                        )}
                        <h2 className="truncate text-sm font-bold text-ink transition group-hover:text-coral-dark sm:text-base">
                          {catalogue(hit.title)}
                        </h2>
                        <p className="mt-1 line-clamp-1 text-xs text-slate sm:text-sm">
                          {!english && hit.shortDescription}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-bold text-coral-dark">
                          {formatPrice(currentPrice)}
                        </p>
                        {hit.discountedPrice !== null &&
                          hit.discountedPrice < hit.price && (
                            <p className="text-xs text-gray-5 line-through">
                              {formatPrice(hit.price)}
                            </p>
                          )}
                        {hit.quantity < 1 && (
                          <p className="mt-1 text-[10px] font-bold uppercase text-slate">
                            {copy.soldOut}
                          </p>
                        )}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-gray-3 px-4 py-2 text-right text-[10px] font-semibold uppercase tracking-wider text-gray-5">
          Search by Algolia
        </div>
      </div>
    </div>
  );
}

