"use client";

import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import ClubRail from "@/components/Common/ClubRail";
import ProductItem from "@/components/Common/ProductItem";
import SortControl from "@/components/Common/SortControl";
import { Product } from "@/types/product";
import { getClub } from "@/utils/clubs";

type Props = {
  products: Product[];
};

const SORT_OPTIONS = [
  { value: "newest", label: "Più recenti", byPrice: false },
  { value: "popular", label: "Più popolari", byPrice: false },
  { value: "price-low", label: "Prezzo crescente", byPrice: true },
  { value: "price-high", label: "Prezzo decrescente", byPrice: true },
] as const;

const PRODUCTS_PER_LOAD = 12;
const MIN_CLUBS_FOR_SHORTCUTS = 3;

const getPrice = (product: Product) => product.discountedPrice || product.price;

export default function CategoryContent({ products }: Props) {
  const [sortBy, setSortBy] = useState("newest");
  const [club, setClub] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_LOAD);
  const [isLoading, setIsLoading] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Price sorting is meaningless when the whole collection shares one price
  const hasPriceRange = useMemo(
    () => new Set(products.map(getPrice)).size > 1,
    [products]
  );
  const sortOptions = SORT_OPTIONS.filter((option) => hasPriceRange || !option.byPrice);

  // Club shortcuts, most kits first; only for collections that span several clubs
  const clubs = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((product) => {
      const name = getClub(product.title);
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
    });
    return Array.from(counts, ([name, count]) => ({ name, count })).sort(
      (a, b) => b.count - a.count
    );
  }, [products]);
  const showClubs = clubs.length >= MIN_CLUBS_FOR_SHORTCUTS;

  // Restore ?squadra=milan so ads and social posts can link straight to one club
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("squadra");
    const match = clubs.find((c) => c.name.toLowerCase() === requested?.toLowerCase());
    if (match) setClub(match.name);
  }, [clubs]);

  const sortedProducts = useMemo(() => {
    const inClub = club ? products.filter((product) => getClub(product.title) === club) : products;

    // Products arrive season-sorted from the server, so "newest" keeps the incoming order
    if (sortBy === "newest") return inClub;

    return [...inClub].sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return getPrice(a) - getPrice(b);
        case "price-high":
          return getPrice(b) - getPrice(a);
        case "popular":
          return b.reviews - a.reviews;
        default:
          return 0;
      }
    });
  }, [club, products, sortBy]);

  // Get visible products (infinite scroll)
  const visibleProducts = sortedProducts.slice(0, visibleCount);
  const hasMore = visibleCount < sortedProducts.length;

  // Load more products
  const loadMore = useCallback(() => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + PRODUCTS_PER_LOAD, sortedProducts.length));
      setIsLoading(false);
    }, 300);
  }, [isLoading, hasMore, sortedProducts.length]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          loadMore();
        }
      },
      { threshold: 0.1, rootMargin: "100px" }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, isLoading, loadMore]);

  const changeSort = (value: string) => {
    setSortBy(value);
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  const changeClub = (name: string | null) => {
    setClub(name);
    setVisibleCount(PRODUCTS_PER_LOAD);
    const url = new URL(window.location.href);
    if (name) url.searchParams.set("squadra", name.toLowerCase());
    else url.searchParams.delete("squadra");
    window.history.replaceState(null, "", url);
  };

  return (
    <>
      {/* Keeps the outline H1 > H2 > H3: product cards use H3 titles */}
      <h2 className="sr-only">Prodotti</h2>
      <div className={`flex items-center justify-between gap-3 ${showClubs ? "mb-4" : "mb-6 border-b border-gray-3 pb-4 sm:mb-8"}`}>
        <p className="text-sm text-slate">
          <span className="font-semibold text-ink">{sortedProducts.length}</span>{" "}
          {sortedProducts.length === 1 ? "prodotto" : "prodotti"}
        </p>

        <SortControl options={sortOptions} value={sortBy} onChange={changeSort} />
      </div>

      {showClubs && (
        <div className="mb-6 sm:mb-8">
          <ClubRail clubs={clubs} total={products.length} selected={club} onChange={changeClub} />
        </div>
      )}

      {visibleProducts.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductItem key={product.id} item={product} />
            ))}
          </div>

          {/* Load more trigger & loading indicator */}
          <div ref={loadMoreRef} className="flex justify-center py-8">
            {isLoading && (
              <div className="flex items-center gap-3 text-gray-500">
                <svg
                  className="w-6 h-6 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span>Caricamento...</span>
              </div>
            )}
            {!hasMore && visibleProducts.length > PRODUCTS_PER_LOAD && (
              <p className="text-gray-400 text-sm">
                Hai visto tutti i {sortedProducts.length} prodotti
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-4 bg-gray-1 px-6 py-20 text-center">
          <h2 className="text-xl font-semibold text-ink">Nessun prodotto in questa collezione</h2>
          <p className="mt-2 text-sm text-slate">Nuove maglie in arrivo a breve.</p>
        </div>
      )}
    </>
  );
}
