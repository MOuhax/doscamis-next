"use client";
import { Link, usePrice, useCopy, useCatalogue } from "@/i18n/client";

import { useLocale } from "use-intl";
import algoliasearch, { type SearchIndex } from "algoliasearch";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AlgoliaProductRecord } from "@/lib/algolia";
import { dosCamisIndex } from "@/lib/searchIndexes";
import { rankHits, readRemovedWords, searchRequest } from "@/utils/searchRank";
import { KIDS_CATEGORY_SLUG } from "@/utils/kids";
import { trackGAEvent } from "@/lib/ga";
import { captureEvent } from "@/lib/posthog";
import { CloseIcon, SearchIcon } from "./icons";

// Long enough that half-typed words ("juv", "paler") aren't recorded as searches
const SEARCH_SETTLED_MS = 1500;

const VISIBLE_HITS = 8;
const MAX_HITS = 100;

type ResultItem = Pick<
  AlgoliaProductRecord,
  "objectID" | "title" | "slug" | "price" | "discountedPrice" | "quantity" | "image"
> & Partial<Pick<AlgoliaProductRecord, "category" | "shortDescription">>;

type SearchModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const copy = useCopy();
  const formatPrice = usePrice();
  const catalogue = useCatalogue();
  const locale = useLocale();
  const english = locale === "en";
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<AlgoliaProductRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [expanded, setExpanded] = useState(false);
  // What was searched instead, when some words of the query match nothing
  const [keptWords, setKeptWords] = useState<string | null>(null);
  const [popular, setPopular] = useState<ResultItem[] | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [settled, setSettled] = useState<{ query: string; results: number } | null>(null);
  const lastTracked = useRef("");

  const index = useMemo<SearchIndex | null>(() => {
    const appId = process.env.NEXT_PUBLIC_ALGOLIA_PROJECT_ID;
    const searchKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY;
    const indexName = dosCamisIndex(english ? "en" : "es");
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
      setSettled(null);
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
        const { term, leagueKids } = searchRequest(normalizedQuery, !english);
        const response = await index.search<AlgoliaProductRecord>(
          term,
          {
            // Enough to hold every shirt of a big club, so the ranking below can pick from all of them
            hitsPerPage: leagueKids ? 1000 : MAX_HITS,
            ...(leagueKids && { filters: `categorySlug:${KIDS_CATEGORY_SLUG}` }),
            attributesToHighlight: ["title"],
            attributesToSnippet: [],
            attributesToRetrieve: [
              "objectID",
              "title",
              "slug",
              "category",
              "price",
              "discountedPrice",
              "quantity",
              "kids",
              "season",
              "image",
            ],
          },
        );
        if (!cancelled) {
          const { kept, unrelated } = readRemovedWords(response.queryAfterRemoval);
          const matches = unrelated ? [] : rankHits(normalizedQuery, response.hits, !english);
          const results = unrelated || leagueKids ? matches.length : response.nbHits;
          setHits(matches);
          setTotal(results);
          setKeptWords(results ? kept : null);
          setExpanded(false);
          setSettled({ query: normalizedQuery, results });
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
  }, [index, isOpen, query, copy, english]);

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

  const hasQuery = query.trim().length >= 2;
  const nothingFound = !isLoading && !error && hasQuery && settled?.results === 0;

  useEffect(() => {
    if (!isOpen || !nothingFound || popular) return;
    let cancelled = false;
    fetch("/api/popular-products")
      .then((response) => (response.ok ? response.json() : []))
      .catch(() => [])
      .then((items: ResultItem[]) => {
        if (!cancelled) setPopular(items);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, nothingFound, popular]);

  // The button disappears once pressed, so keyboard users continue from the first new shirt
  useEffect(() => {
    if (expanded) listRef.current?.querySelectorAll("a")[VISIBLE_HITS]?.focus({ preventScroll: true });
  }, [expanded]);

  if (!isOpen) return null;

  const openProduct = () => {
    trackSearch();
    onClose();
  };
  const whatsappUrl = `https://wa.me/447594633540?text=${encodeURIComponent(
    copy.searchWhatsAppMessage.replace("{query}", () => query.trim()),
  )}`;

  const renderItem = (hit: ResultItem) => {
    const currentPrice = hit.discountedPrice ?? hit.price;
    return (
      <li key={hit.objectID}>
        <Link
          href={`/products/${hit.slug}`}
          onClick={openProduct}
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
                {hit.category}
              </p>
            )}
            <h2 className="truncate text-sm font-bold text-ink transition group-hover:text-coral-dark sm:text-base">
              {hit.title}
            </h2>
            {locale === "it" && hit.shortDescription && (
              <p className="mt-1 line-clamp-1 text-xs text-slate sm:text-sm">{hit.shortDescription}</p>
            )}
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
  };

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
          {nothingFound && (
            <div>
              <div className="px-2 pb-6 pt-6 text-center">
                <p className="font-bold text-ink" role="status">
                  {copy.noProductsFoundFor}{query.trim()}".
                </p>
                <p className="mx-auto mt-2 max-w-sm text-sm text-slate">{copy.searchAskForShirt}</p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={trackSearch}
                  className="mt-4 inline-flex min-h-11 items-center rounded-full bg-ink px-6 text-sm font-bold text-white transition hover:bg-coral-dark"
                >
                  {copy.searchAskOnWhatsApp}
                </a>
              </div>
              {popular && popular.length > 0 && (
                <section aria-labelledby="search-popular" className="border-t border-gray-3 pt-4">
                  <h2 id="search-popular" className="px-2 pb-1 text-sm font-bold text-ink sm:px-3">
                    {copy.searchPopular}
                  </h2>
                  <ul className="space-y-1">{popular.map(item => renderItem({ ...item, title: catalogue(item.title) }))}</ul>
                </section>
              )}
            </div>
          )}

          {!isLoading && !error && hits.length > 0 && keptWords && (
            <p className="px-2 pb-3 pt-1 text-sm text-slate sm:px-3" role="status">
              {copy.searchShowingInstead
                .replace("{query}", () => query.trim())
                .replace("{kept}", () => keptWords)}
            </p>
          )}
          {!isLoading && !error && hits.length > 0 && (
            <ul ref={listRef} className="space-y-1">
              {(expanded ? hits : hits.slice(0, VISIBLE_HITS)).map(renderItem)}
            </ul>
          )}
          {!isLoading && !error && !expanded && hits.length > VISIBLE_HITS && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="mt-3 min-h-11 w-full rounded-full border border-ink/20 px-6 text-sm font-bold text-ink transition hover:bg-ink hover:text-white"
            >
              {total > hits.length ? copy.searchSeeMore : copy.searchSeeAll.replace("{count}", String(total))}
            </button>
          )}
        </div>

        <div className="border-t border-gray-3 px-4 py-2 text-right text-[10px] font-semibold uppercase tracking-wider text-gray-5">
          {locale === "es" ? "Búsqueda con Algolia" : "Search by Algolia"}
        </div>
      </div>
    </div>
  );
}

