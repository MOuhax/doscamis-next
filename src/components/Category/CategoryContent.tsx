"use client";

import { useMemo, useState, useEffect, useRef, useCallback } from "react";
import ProductItem from "@/components/Common/ProductItem";
import { Product } from "@/types/product";
import { formatPrice } from "@/utils/formatePrice";

type Props = {
  products: Product[];
};

type Availability = "all" | "in-stock" | "out-of-stock";

const PRODUCTS_PER_LOAD = 12;

export default function CategoryContent({ products }: Props) {
  const highestPrice = useMemo(
    () =>
      Math.ceil(
        Math.max(
          0,
          ...products.map((product) => product.discountedPrice || product.price)
        )
      ),
    [products]
  );
  const [sortBy, setSortBy] = useState("newest");
  const [availability, setAvailability] = useState<Availability>("all");
  const [maxPrice, setMaxPrice] = useState(highestPrice);
  const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_LOAD);
  const [isLoading, setIsLoading] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const filteredProducts = useMemo(() => {
    const result = products.filter((product) => {
      const price = product.discountedPrice || product.price;
      const matchesPrice = price <= maxPrice;
      const matchesAvailability =
        availability === "all" ||
        (availability === "in-stock" && product.quantity > 0) ||
        (availability === "out-of-stock" && product.quantity < 1);

      return matchesPrice && matchesAvailability;
    });

    // Note: Products were migrated with inverted timestamps (new season products have earlier dates)
    // So we swap the sort order to show new season products first when "newest" is selected
    return result.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        case "oldest":
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case "price-low":
          return (a.discountedPrice || a.price) - (b.discountedPrice || b.price);
        case "price-high":
          return (b.discountedPrice || b.price) - (a.discountedPrice || a.price);
        case "popular":
          return b.reviews - a.reviews;
        default:
          return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      }
    });
  }, [availability, maxPrice, products, sortBy]);

  // Get visible products (infinite scroll)
  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  // Load more products
  const loadMore = useCallback(() => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    setTimeout(() => {
      setVisibleCount((prev) => Math.min(prev + PRODUCTS_PER_LOAD, filteredProducts.length));
      setIsLoading(false);
    }, 300);
  }, [isLoading, hasMore, filteredProducts.length]);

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

  const updateFilter = (update: () => void) => {
    update();
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  const resetFilters = () => {
    setSortBy("newest");
    setAvailability("all");
    setMaxPrice(highestPrice);
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  return (
    <>
      <div className="mb-8 rounded-2xl border border-gray-3 bg-white p-4 shadow-1 sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-sm font-medium text-slate">
              <span className="text-ink">{filteredProducts.length}</span>{" "}
              {filteredProducts.length === 1 ? "prodotto" : "prodotti"}
            </p>
            <p className="mt-1 text-xs text-gray-5">Filtra e ordina questa collezione</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:flex xl:items-end">
            <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate">
              Disponibilità
              <select
                value={availability}
                onChange={(event) =>
                  updateFilter(() => setAvailability(event.target.value as Availability))
                }
                className="min-w-44 rounded-lg border-gray-3 bg-white py-2.5 pl-3 pr-9 text-sm font-medium normal-case tracking-normal text-ink focus:border-electric focus:ring-electric"
              >
                <option value="all">Tutti i prodotti</option>
                <option value="in-stock">Disponibile</option>
                <option value="out-of-stock">Esaurito</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate">
              Prezzo fino a
              <select
                value={maxPrice}
                onChange={(event) =>
                  updateFilter(() => setMaxPrice(Number(event.target.value)))
                }
                className="min-w-40 rounded-lg border-gray-3 bg-white py-2.5 pl-3 pr-9 text-sm font-medium normal-case tracking-normal text-ink focus:border-electric focus:ring-electric"
              >
                <option value={highestPrice}>Qualsiasi prezzo</option>
                {[25, 50, 100, 250, 500]
                  .filter((price) => price < highestPrice)
                  .map((price) => (
                    <option key={price} value={price}>
                      {formatPrice(price)}
                    </option>
                  ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate sm:col-span-2 xl:col-span-1">
              Ordina per
              <select
                value={sortBy}
                onChange={(event) =>
                  updateFilter(() => setSortBy(event.target.value))
                }
                className="min-w-48 rounded-lg border-gray-3 bg-white py-2.5 pl-3 pr-9 text-sm font-medium normal-case tracking-normal text-ink focus:border-electric focus:ring-electric"
              >
                <option value="newest">Più recenti</option>
                <option value="oldest">Meno recenti</option>
                <option value="price-low">Prezzo: dal più basso</option>
                <option value="price-high">Prezzo: dal più alto</option>
                <option value="popular">Più popolari</option>
              </select>
            </label>

            {(availability !== "all" || maxPrice !== highestPrice || sortBy !== "newest") && (
              <button
                type="button"
                onClick={resetFilters}
                className="h-[42px] rounded-lg border border-gray-3 px-4 text-sm font-semibold text-slate transition-colors hover:border-ink hover:text-ink sm:col-span-2 xl:col-span-1"
              >
                Cancella filtri
              </button>
            )}
          </div>
        </div>
      </div>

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
                Hai visto tutti i {filteredProducts.length} prodotti
              </p>
            )}
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-4 bg-gray-1 px-6 py-20 text-center">
          <h2 className="text-xl font-semibold text-ink">Nessun prodotto trovato</h2>
          <p className="mt-2 text-sm text-slate">
            Prova a modificare i filtri di disponibilità o prezzo.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 rounded-lg bg-electric px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-dark"
          >
            Cancella filtri
          </button>
        </div>
      )}
    </>
  );
}
