"use client";
import { useLanguageTransfer } from "@/i18n/transfer";
import { useCopy, useCatalogue } from "@/i18n/client";

import { useState, useMemo, useEffect, useCallback } from "react";
import type { ShopProduct as Product } from "@/lib/productCard";
import ProductItem from "@/components/Common/ProductItem";
import ClubRail from "@/components/Common/ClubRail";
import SortControl from "@/components/Common/SortControl";
import ShopCollections, { type CollectionCard } from "./ShopCollections";
import ShopFilters, { type FacetKey, type FacetOption } from "./ShopFilters";
import { getClub, getClubLogo } from "@/utils/clubs";
import { KIT_TYPES, getKitType, getSeasonBucket } from "@/utils/productFacets";
import { formatSeason } from "@/utils/season";
import { KIDS_CATEGORY_SLUG } from "@/utils/kids";

type Category = { title: string; slug: string };

type Props = {
  initialProducts: Product[];
  categories: Category[];
};

const PRODUCTS_PER_LOAD = 12;

// Collections lead with what Italian shoppers come for; the rest follow by size
const COLLECTION_ORDER = [
  "serie-a",
  "world-cup-2026",
  "completini-bambino",
  "italia",
  "retro",
  "nazionali",
  "premier-league",
  "la-liga",
];
const MIN_COLLECTION_SIZE = 3;
const MAX_CLUBS = 24;

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

type Filters = {
  category: string;
  club: string | null;
  seasons: string[];
  kitTypes: string[];
  sizes: string[];
};

type FilterKey = keyof Filters;

type Facets = { club: string | null; season: string; kitType: string | null; sizes: string[] };

const getPrice = (product: Product) => product.discountedPrice || product.price;

export default function ShopContent({ initialProducts, categories }: Props) {
  const copy = useCopy();
  const catalogue = useCatalogue();
  const SORT_OPTIONS = [
    { value: "newest", label: copy.newest, byPrice: false },
    { value: "popular", label: copy.mostPopular, byPrice: false },
    { value: "price-low", label: copy.priceLowToHigh, byPrice: true },
    { value: "price-high", label: copy.priceHighToLow, byPrice: true },
  ] as const;

  const [filters, setFilters] = useState<Filters>({
    category: "",
    club: null,
    seasons: [],
    kitTypes: [],
    sizes: [],
  });
  const [sortBy, setSortBy] = useState<string>("newest");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_LOAD);

  // Title-derived facets, computed once per product
  const facetsById = useMemo(
    () =>
      new Map<string, Facets>(
        initialProducts.map((product) => [
          product.id,
          {
            club: getClub(product.title),
            season: getSeasonBucket(product.title),
            kitType: getKitType(product.title),
            sizes: product.sizes,
          },
        ])
      ),
    [initialProducts]
  );

  // Does the product pass every filter except `skip`? Skipping one filter gives that filter's counts.
  const matches = useCallback(
    (product: Product, skip?: FilterKey) => {
      const f = facetsById.get(product.id)!;
      return (
        // Kids products only show in their own collection: adult shoppers link to them from the product page
        (skip === "category" ||
          (filters.category ? product.categorySlug === filters.category : product.categorySlug !== KIDS_CATEGORY_SLUG)) &&
        (skip === "club" || !filters.club || f.club === filters.club) &&
        (skip === "seasons" || !filters.seasons.length || filters.seasons.includes(f.season)) &&
        (skip === "kitTypes" || !filters.kitTypes.length || (f.kitType !== null && filters.kitTypes.includes(f.kitType))) &&
        (skip === "sizes" || !filters.sizes.length || f.sizes.some((size) => filters.sizes.includes(size)))
      );
    },
    [facetsById, filters]
  );

  const countBy = useCallback(
    (skip: FilterKey, keyOf: (product: Product) => string | string[] | null) => {
      const counts = new Map<string, number>();
      initialProducts.forEach((product) => {
        if (!matches(product, skip)) return;
        const keys = keyOf(product);
        (Array.isArray(keys) ? new Set(keys) : keys ? [keys] : []).forEach((key) =>
          counts.set(key, (counts.get(key) ?? 0) + 1)
        );
      });
      return counts;
    },
    [initialProducts, matches]
  );

  const collectionSizes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const { categorySlug } of initialProducts) {
      if (categorySlug) counts.set(categorySlug, (counts.get(categorySlug) ?? 0) + 1);
    }
    return counts;
  }, [initialProducts]);

  // Collection pills in the curated order
  const collections = useMemo<CollectionCard[]>(() => {
    const counts = countBy("category", (product) => product.categorySlug ?? null);
    const rank = (slug: string) => {
      const index = COLLECTION_ORDER.indexOf(slug);
      return index === -1 ? COLLECTION_ORDER.length : index;
    };
    return categories
      .map((category) => {
        return {
          slug: category.slug,
          title: catalogue(category.title),
          count: counts.get(category.slug) ?? 0,
          size: collectionSizes.get(category.slug) ?? 0,
        };
      })
      // Hide tiny collections, and ones the other filters have emptied
      .filter(
        (card) =>
          card.slug === filters.category || (card.size >= MIN_COLLECTION_SIZE && card.count > 0)
      )
      .sort((a, b) => rank(a.slug) - rank(b.slug) || b.size - a.size)
      .map(({ size: _size, ...card }) => card);
  }, [categories, countBy, filters.category, collectionSizes, catalogue]);

  const clubs = useMemo(() => {
    const counts = countBy("club", (product) => facetsById.get(product.id)!.club);
    return Array.from(counts, ([name, count]) => ({ name, count }))
      .filter((club) => getClubLogo(club.name) || club.name === filters.club)
      .sort((a, b) => b.count - a.count)
      .slice(0, MAX_CLUBS);
  }, [countBy, facetsById, filters.club]);
  const clubTotal = useMemo(
    () => initialProducts.filter((product) => matches(product, "club")).length,
    [initialProducts, matches]
  );
  const collectionTotal = useMemo(
    () => initialProducts.filter(
      (product) => product.categorySlug !== KIDS_CATEGORY_SLUG && matches(product, "category")
    ).length,
    [initialProducts, matches]
  );

  const facets = useMemo(() => {
    const seasonCounts = countBy("seasons", (product) => facetsById.get(product.id)!.season);
    const typeCounts = countBy("kitTypes", (product) => facetsById.get(product.id)!.kitType);
    const sizeCounts = countBy("sizes", (product) => facetsById.get(product.id)!.sizes);

    const seasons: FacetOption[] = Array.from(new Set(Array.from(facetsById.values(), (f) => f.season)))
      .sort((a, b) => (b === "older" ? -1 : a === "older" ? 1 : Number(b) - Number(a)))
      .map((value) => ({
        value,
        label: value === "older" ? copy.older : formatSeason(Number(value)),
        count: seasonCounts.get(value) ?? 0,
      }));
    const kitTypes: FacetOption[] = KIT_TYPES.map((type) => ({
      value: type.value,
      label: catalogue(type.label),
      count: typeCounts.get(type.value) ?? 0,
    }));
    const sizes: FacetOption[] = Array.from(new Set(Array.from(facetsById.values(), (f) => f.sizes).flat()))
      .sort((a, b) => {
        const ai = SIZE_ORDER.indexOf(a);
        const bi = SIZE_ORDER.indexOf(b);
        if (ai !== -1 || bi !== -1) return ai === -1 ? 1 : bi === -1 ? -1 : ai - bi;
        return a.localeCompare(b, "it", { numeric: true });
      })
      .map((value) => ({ value, label: catalogue(value), count: sizeCounts.get(value) ?? 0 }));

    return [
      { key: "seasons" as const, title: copy.season, options: seasons },
      { key: "kitTypes" as const, title: copy.shirtType, options: kitTypes },
      { key: "sizes" as const, title: copy.size, options: sizes },
    ];
  }, [countBy, facetsById, catalogue, copy]);

  const hasPriceRange = useMemo(
    () => new Set(initialProducts.map(getPrice)).size > 1,
    [initialProducts]
  );
  const sortOptions = SORT_OPTIONS.filter((option) => hasPriceRange || !option.byPrice);

  const filteredProducts = useMemo(() => {
    const result = initialProducts.filter((product) => matches(product));
    switch (sortBy) {
      case "price-low":
        return result.sort((a, b) => getPrice(a) - getPrice(b));
      case "price-high":
        return result.sort((a, b) => getPrice(b) - getPrice(a));
      case "popular":
        return result.sort((a, b) => b.reviews - a.reviews);
      default:
        return result.sort((a, b) => a.rank - b.rank);
    }
  }, [initialProducts, matches, sortBy]);

  // Restore ?category=, ?squadra= and ?sort= from shared links. Read in the browser so the
  // page itself can be cached; this runs before the URL sync below rewrites the query.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const category = params.get("category");
    const sort = params.get("sort");
    const requested = params.get("squadra")?.toLowerCase();
    const club = requested
      ? Array.from(facetsById.values()).find((f) => f.club?.toLowerCase() === requested)?.club
      : undefined;
    if (category || club) {
      setFilters((current) => ({ ...current, category: category || current.category, club: club ?? current.club }));
    }
    if (sort) setSortBy(sort);
  }, [facetsById]);

  useLanguageTransfer("shop", { filters, sortBy, visibleCount }, draft => {
    const { seasons, sizes, kitTypes } = draft.filters;
    if ([seasons, sizes, kitTypes].every(list => Array.isArray(list) && list.every(v => typeof v === "string"))) {
      // Collection and team are already restored from the URL.
      setFilters(current => ({ ...current, seasons, sizes, kitTypes }));
    }
    if (sortOptions.some(option => option.value === draft.sortBy)) setSortBy(draft.sortBy);
    if (Number.isInteger(draft.visibleCount) && draft.visibleCount > 0) {
      setVisibleCount(Math.max(PRODUCTS_PER_LOAD, Math.min(initialProducts.length, draft.visibleCount)));
    }
  });

  // Keep the URL shareable: collection and club only, the rest is browsing state
  useEffect(() => {
    const url = new URL(window.location.href);
    const set = (key: string, value: string | null) =>
      value ? url.searchParams.set(key, value) : url.searchParams.delete(key);
    set("category", filters.category || null);
    set("squadra", filters.club?.toLowerCase() ?? null);
    window.history.replaceState(null, "", url);
  }, [filters.category, filters.club]);

  // Bottom sheet: lock page scroll and close on Escape
  useEffect(() => {
    if (!sheetOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setSheetOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen]);

  // Visible products: more are revealed by the "Carica altri" button so the footer stays reachable
  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const loadMore = () =>
    setVisibleCount((prev) => Math.min(prev + PRODUCTS_PER_LOAD, filteredProducts.length));

  const update = (next: Partial<Filters>) => {
    setFilters((current) => ({ ...current, ...next }));
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  const toggleFacet = (key: FacetKey, value: string) =>
    update({
      [key]: filters[key].includes(value)
        ? filters[key].filter((item) => item !== value)
        : [...filters[key], value],
    });

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  const clearFilters = () => update({ category: "", club: null, seasons: [], kitTypes: [], sizes: [] });

  const facetLabel = (key: FacetKey, value: string) =>
    facets.find((facet) => facet.key === key)?.options.find((option) => option.value === value)?.label ?? value;

  // Everything currently narrowing the grid, as removable chips
  const activeChips = [
    ...(filters.category
      ? [{ label: collections.find((c) => c.slug === filters.category)?.title ?? filters.category, remove: () => update({ category: "" }) }]
      : []),
    ...(filters.club ? [{ label: catalogue(filters.club), remove: () => update({ club: null }) }] : []),
    ...(["seasons", "kitTypes", "sizes"] as const).flatMap((key) =>
      filters[key].map((value) => ({
        label: key === "sizes" ? `${copy.size} ${catalogue(value)}` : facetLabel(key, value),
        remove: () => toggleFacet(key, value),
      }))
    ),
  ];
  const panelFilterCount = filters.seasons.length + filters.kitTypes.length + filters.sizes.length;
  const countLabel = `${filteredProducts.length} ${filteredProducts.length === 1 ? copy.productAlt : copy.productsAlt}`;

  return (
    <div>
      <section aria-label={copy.collections} className="mb-4 sm:mb-6">
        <ShopCollections
          collections={collections}
          total={collectionTotal}
          selected={filters.category}
          onChange={(category) => update({ category })}
        />
      </section>

      {clubs.length > 0 && (
        <section aria-label={copy.teams} className="mb-4 lg:mb-8">
          <ClubRail
            clubs={clubs}
            total={clubTotal}
            selected={filters.club}
            onChange={(club) => update({ club })}
            wrapOnDesktop={false}
          />
        </section>
      )}

      {/* Phones: filter + sort bar that stays under the header */}
      <div className="sticky top-24 z-30 -mx-4 mb-4 flex items-center gap-3 border-b border-gray-3 bg-white/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink py-2 pl-3.5 pr-4 text-sm font-semibold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-electric focus-visible:ring-offset-2"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
            <path strokeLinecap="round" d="M3 5h14M6 10h8M8.5 15h3" />
          </svg>
          {copy.filters}
          {panelFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-xs font-bold text-ink">
              {panelFilterCount}
            </span>
          )}
        </button>
        <div className="ml-auto" />
        <SortControl options={sortOptions} value={sortBy} onChange={handleSortChange} />
      </div>

      <div className="flex gap-10">
        {/* Desktop: filters beside the grid */}
        <aside className="hidden w-56 shrink-0 lg:block">
          {/* Scrolls on its own if open sections outgrow the screen */}
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1 [scrollbar-width:thin]">
            <ShopFilters facets={facets} selected={filters} onToggle={toggleFacet} />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-5 hidden items-center justify-between gap-4 lg:flex">
            <p className="text-sm text-slate">
              <span className="font-semibold text-ink">{filteredProducts.length}</span>{" "}
              {filteredProducts.length === 1 ? copy.productAlt : copy.productsAlt}
            </p>
            <SortControl options={sortOptions} value={sortBy} onChange={handleSortChange} />
          </div>

          {activeChips.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.remove}
                  aria-label={`${copy.removeFilter} ${chip.label}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gray-1 py-1.5 pl-3 pr-2 text-xs font-semibold text-ink ring-1 ring-gray-3 transition-colors hover:ring-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-electric"
                >
                  {chip.label}
                  <svg className="h-3.5 w-3.5 text-slate" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                  </svg>
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="px-1 text-xs font-semibold text-slate underline underline-offset-2 hover:text-ink"
              >
                {copy.clearAll}
              </button>
            </div>
          )}

          {/* Products Grid */}
          {visibleProducts.length > 0 ? (
            <>
              {/* Keeps the outline H1 > H2 > H3: product cards use H3 titles */}
              <h2 className="sr-only">{copy.products}</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                {visibleProducts.map((product) => (
                  <ProductItem key={product.id} item={product} />
                ))}
              </div>

              {/* Manual "load more" instead of infinite scroll, so the footer stays reachable */}
              {filteredProducts.length > PRODUCTS_PER_LOAD && (
                <div className="flex flex-col items-center gap-3 py-8">
                  <p className="text-[13px] text-[#475467]">
                    {copy.showing} {visibleProducts.length} {copy.of} {filteredProducts.length} {copy.productsAlt}
                  </p>
                  {hasMore && (
                    <button
                      type="button"
                      onClick={loadMore}
                      className="rounded bg-[#000] px-8 py-3 text-[12px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#dc2626] focus:outline-none focus-visible:ring-2 focus-visible:ring-electric"
                    >
                      {copy.loadMore}
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-4 bg-gray-1 px-6 py-16 text-center">
              <h3 className="mb-1.5 text-[15px] font-bold text-[#000]">{copy.noShirtsMatchTheseFilters}</h3>
              <p className="mb-4 text-[13px] text-[#475467]">{copy.removeAFilterToSeeMoreShirts}</p>
              <button
                onClick={clearFilters}
                className="rounded bg-[#000] px-5 py-2 text-[12px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#dc2626]"
              >
                {copy.clearFilters}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Phones: filters in a bottom sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[1000] lg:hidden" role="dialog" aria-modal="true" aria-label={copy.filters}>
          <div className="absolute inset-0 bg-black/40" onClick={() => setSheetOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col rounded-t-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-3 px-5 py-4">
              <h2 className="text-base font-bold text-ink">{copy.filters}</h2>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label={copy.closeFilters}
                className="-mr-2 rounded-full p-2 text-slate hover:bg-gray-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </div>
            <div className="overflow-y-auto px-5 pb-5">
              <ShopFilters facets={facets} selected={filters} onToggle={toggleFacet} defaultOpen />
            </div>
            <div className="flex gap-3 border-t border-gray-3 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => update({ seasons: [], kitTypes: [], sizes: [] })}
                className="rounded-full border border-gray-3 px-5 py-3 text-sm font-semibold text-ink hover:border-ink"
              >
                {copy.clear}
              </button>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="flex-1 rounded-full bg-ink py-3 text-sm font-bold text-white hover:bg-[#dc2626]"
              >
                {copy.show} {countLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
