"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { Product } from "@/types/product";
import ProductItem from "@/components/Common/ProductItem";
import ShopSidebar from "./ShopSidebar";
import ShopToolbar from "./ShopToolbar";

type Category = {
  id: number;
  title: string;
  slug: string;
  image?: string | null;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type Props = {
  initialProducts: Product[];
  categories: Category[];
  searchParams: {
    category?: string;
    sort?: string;
    page?: string;
    minPrice?: string;
    maxPrice?: string;
  };
};

const PRODUCTS_PER_LOAD = 12;

export default function ShopContent({
  initialProducts,
  categories,
  searchParams,
}: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.category || ""
  );
  const [sortBy, setSortBy] = useState<string>(searchParams.sort || "newest");
  const [priceRange, setPriceRange] = useState<[number, number]>([
    Number(searchParams.minPrice) || 0,
    Number(searchParams.maxPrice) || 10000,
  ]);
  const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_LOAD);
  const [isLoading, setIsLoading] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Filter by category
    if (selectedCategory) {
      result = result.filter(
        (product) => product.category?.slug === selectedCategory
      );
    }

    // Filter by price range
    result = result.filter((product) => {
      const price = product.discountedPrice || product.price;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    // Sort products
    // Note: Products were migrated with inverted timestamps (new season products have earlier dates)
    // So we swap the sort order to show new season products first when "newest" is selected
    switch (sortBy) {
      case "newest":
        result.sort(
          (a, b) =>
            new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
        );
        break;
      case "oldest":
        result.sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        break;
      case "price-low":
        result.sort(
          (a, b) =>
            (a.discountedPrice || a.price) - (b.discountedPrice || b.price)
        );
        break;
      case "price-high":
        result.sort(
          (a, b) =>
            (b.discountedPrice || b.price) - (a.discountedPrice || a.price)
        );
        break;
      case "popular":
        result.sort((a, b) => b.reviews - a.reviews);
        break;
      default:
        break;
    }

    return result;
  }, [initialProducts, selectedCategory, sortBy, priceRange]);

  // Get visible products (infinite scroll)
  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  // Load more products
  const loadMore = useCallback(() => {
    if (isLoading || !hasMore) return;

    setIsLoading(true);
    // Simulate smooth loading delay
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

  // Reset visible count when filters change
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  const handlePriceRangeChange = (range: [number, number]) => {
    setPriceRange(range);
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  const clearFilters = () => {
    setSelectedCategory("");
    setPriceRange([0, 10000]);
    setSortBy("newest");
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  return (
    <div className="flex flex-col gap-8 lg:flex-row">
      {/* Sidebar */}
      <div className="w-full lg:w-72 shrink-0">
        <ShopSidebar
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          priceRange={priceRange}
          onPriceRangeChange={handlePriceRangeChange}
          onClearFilters={clearFilters}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Toolbar */}
        <ShopToolbar
          totalProducts={filteredProducts.length}
          sortBy={sortBy}
          onSortChange={handleSortChange}
        />

        {/* Products Grid */}
        {visibleProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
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
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <svg
              className="w-16 h-16 mb-4 text-gray-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
            <h3 className="mb-2 text-lg font-semibold text-dark">
              No products found
            </h3>
            <p className="mb-4 text-gray-500">
              Try adjusting your filters or browse all products
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-2 text-white transition-colors rounded-lg bg-blue hover:bg-blue-dark"
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
