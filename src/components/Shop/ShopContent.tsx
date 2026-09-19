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
  allTags: string[];
  searchParams: {
    category?: string;
    sort?: string;
    page?: string;
  };
};

const PRODUCTS_PER_LOAD = 12;

export default function ShopContent({
  initialProducts,
  categories,
  allTags,
  searchParams,
}: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.category || ""
  );
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<string>(searchParams.sort || "newest");
  const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_LOAD);
  const [isLoading, setIsLoading] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const allSizes = useMemo(() => {
    const preferredOrder = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
    return Array.from(new Set(
      initialProducts.flatMap((product) =>
        product.productVariants
          .map((variant) => variant.size)
          .filter((size) => size && size.toLowerCase() !== "default"),
      ),
    )).sort((a, b) => {
      const aIndex = preferredOrder.indexOf(a);
      const bIndex = preferredOrder.indexOf(b);
      if (aIndex !== -1 || bIndex !== -1) {
        if (aIndex === -1) return 1;
        if (bIndex === -1) return -1;
        return aIndex - bIndex;
      }
      return a.localeCompare(b, "it", { numeric: true });
    });
  }, [initialProducts]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Filter by category
    if (selectedCategory) {
      result = result.filter(
        (product) => product.category?.slug === selectedCategory
      );
    }

    // Filter by tags (product must have ALL selected tags)
    if (selectedTags.length > 0) {
      result = result.filter((product) =>
        selectedTags.every((tag) => product.tags?.includes(tag))
      );
    }

    // A product may match any of the selected available sizes.
    if (selectedSizes.length > 0) {
      result = result.filter((product) =>
        product.productVariants.some((variant) => selectedSizes.includes(variant.size)),
      );
    }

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
  }, [initialProducts, selectedCategory, selectedTags, selectedSizes, sortBy]);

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

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  const handleSizeToggle = (size: string) => {
    setSelectedSizes((current) =>
      current.includes(size) ? current.filter((item) => item !== size) : [...current, size],
    );
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    setVisibleCount(PRODUCTS_PER_LOAD);
  };

  const clearFilters = () => {
    setSelectedCategory("");
    setSelectedTags([]);
    setSelectedSizes([]);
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
          allTags={allTags}
          selectedTags={selectedTags}
          onTagToggle={handleTagToggle}
          allSizes={allSizes}
          selectedSizes={selectedSizes}
          onSizeToggle={handleSizeToggle}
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
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {visibleProducts.map((product) => (
                <ProductItem key={product.id} item={product} />
              ))}
            </div>

            {/* Load more trigger & loading indicator */}
            <div ref={loadMoreRef} className="flex justify-center py-6">
              {isLoading && (
                <div className="flex items-center gap-2 text-[#98a2b3]">
                  <svg
                    className="h-5 w-5 animate-spin"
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
                  <span className="text-[13px]">Caricamento...</span>
                </div>
              )}
              {!hasMore && visibleProducts.length > PRODUCTS_PER_LOAD && (
                <p className="text-[12px] text-[#98a2b3]">
                  Hai visto tutti i {filteredProducts.length} prodotti
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <svg
              className="mb-4 h-12 w-12 text-[#d0d5dd]"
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
            <h3 className="mb-1.5 text-[15px] font-bold text-[#1D2939]">
              Nessun prodotto trovato
            </h3>
            <p className="mb-4 text-[13px] text-[#475467]">
              Prova a modificare i filtri o sfoglia tutti i prodotti
            </p>
            <button
              onClick={clearFilters}
              className="rounded bg-[#1D2939] px-5 py-2 text-[12px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#e11d48]"
            >
              Cancella filtri
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
