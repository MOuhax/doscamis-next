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

// Keep the most commercially relevant current shirts visible in the first row.
// The list mixes popular Serie A clubs with Italy so one group cannot crowd out
// the other. Products not listed here are ranked dynamically below.
const FEATURED_CURRENT_SHIRTS = [
  "juventus-away-26-27",
  "italia-figc-maglia-away-2026-27",
  "ac-milan-away-26-27",
  "maglia-italia-uomo-casa-2026-2027",
  "inter-milan-home-26-27",
  "italia-home-2026",
  "napoli-home-26-27",
  "italy-2026-home",
  "roma-home-26-27",
  "como-home-court-26-27",
] as const;

const featuredCurrentRank = new Map<string, number>(
  FEATURED_CURRENT_SHIRTS.map((slug, index) => [slug, index]),
);

const POPULAR_SERIE_A_CLUBS = [
  "juventus",
  "milan",
  "inter",
  "napoli",
  "roma",
  "como",
  "atalanta",
  "lazio",
  "fiorentina",
];

function productSearchText(product: Product) {
  return `${product.title} ${product.slug}`.toLocaleLowerCase("it");
}

function isCurrentShirt(product: Product) {
  const text = productSearchText(product);
  return (
    /(^|\D)(2026|2027)(\D|$)/.test(text) ||
    /(^|\D)26\s*[-/]\s*27(\D|$)/.test(text)
  );
}

function isPopularSerieAShirt(product: Product) {
  if (product.category?.slug !== "serie-a") return false;
  const text = productSearchText(product);
  return POPULAR_SERIE_A_CLUBS.some((club) => text.includes(club));
}

function isItalyShirt(product: Product) {
  return /(^|\W)(italia|italy)(\W|$)/.test(productSearchText(product));
}

function addedAt(product: Product) {
  return new Date(product.createdAt ?? product.updatedAt).getTime();
}

function compareNewestFirst(a: Product, b: Product) {
  const featuredA = featuredCurrentRank.get(a.slug);
  const featuredB = featuredCurrentRank.get(b.slug);
  if (featuredA !== undefined || featuredB !== undefined) {
    if (featuredA === undefined) return 1;
    if (featuredB === undefined) return -1;
    return featuredA - featuredB;
  }

  const currentA = isCurrentShirt(a);
  const currentB = isCurrentShirt(b);
  const preferredA = currentA && (isPopularSerieAShirt(a) || isItalyShirt(a));
  const preferredB = currentB && (isPopularSerieAShirt(b) || isItalyShirt(b));

  if (preferredA !== preferredB) return preferredA ? -1 : 1;
  if (currentA !== currentB) return currentA ? -1 : 1;
  return addedAt(b) - addedAt(a);
}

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

    // Sort products. The default combines merchandising priorities with the
    // real creation date; explicit price/popularity choices remain uncurated.
    switch (sortBy) {
      case "newest":
        result.sort(compareNewestFirst);
        break;
      case "oldest":
        result.sort((a, b) => addedAt(a) - addedAt(b));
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
              className="rounded bg-[#1D2939] px-5 py-2 text-[12px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#dc2626]"
            >
              Cancella filtri
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
