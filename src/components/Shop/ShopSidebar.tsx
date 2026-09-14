"use client";

import { useState } from "react";
import * as Slider from "@radix-ui/react-slider";
import { formatPrice } from "@/utils/formatePrice";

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
  categories: Category[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  priceRange: [number, number];
  onPriceRangeChange: (range: [number, number]) => void;
  onClearFilters: () => void;
};

export default function ShopSidebar({
  categories,
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  onClearFilters,
}: Props) {
  const [localPriceRange, setLocalPriceRange] =
    useState<[number, number]>(priceRange);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handlePriceChange = (value: number[]) => {
    setLocalPriceRange([value[0], value[1]]);
  };

  const applyPriceFilter = () => {
    onPriceRangeChange(localPriceRange);
  };

  const sidebarContent = (
    <div className="space-y-6">
      {/* Categories */}
      <div className="p-5 bg-white border rounded-xl border-gray-3">
        <h3 className="mb-4 text-lg font-semibold text-dark">Categories</h3>
        <ul className="space-y-2">
          <li>
            <button
              onClick={() => onCategoryChange("")}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                selectedCategory === ""
                  ? "bg-blue text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              All Categories
            </button>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <button
                onClick={() => onCategoryChange(category.slug)}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                  selectedCategory === category.slug
                    ? "bg-blue text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {category.title}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price Range */}
      <div className="p-5 bg-white border rounded-xl border-gray-3">
        <h3 className="mb-4 text-lg font-semibold text-dark">Price Range</h3>
        <div className="space-y-4">
          <Slider.Root
            className="relative flex items-center w-full h-5 select-none touch-none"
            value={localPriceRange}
            onValueChange={handlePriceChange}
            max={10000}
            min={0}
            step={10}
            minStepsBetweenThumbs={1}
          >
            <Slider.Track className="relative h-1 rounded-full bg-gray-200 grow">
              <Slider.Range className="absolute h-full rounded-full bg-blue" />
            </Slider.Track>
            <Slider.Thumb
              className="block w-5 h-5 bg-white border-2 rounded-full shadow-md border-blue focus:outline-none focus:ring-2 focus:ring-blue focus:ring-offset-2"
              aria-label="Min price"
            />
            <Slider.Thumb
              className="block w-5 h-5 bg-white border-2 rounded-full shadow-md border-blue focus:outline-none focus:ring-2 focus:ring-blue focus:ring-offset-2"
              aria-label="Max price"
            />
          </Slider.Root>

          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>{formatPrice(localPriceRange[0])}</span>
            <span>{formatPrice(localPriceRange[1])}</span>
          </div>

          <button
            onClick={applyPriceFilter}
            className="w-full px-4 py-2 text-sm font-medium text-white transition-colors rounded-lg bg-blue hover:bg-blue-dark"
          >
            Apply Price Filter
          </button>
        </div>
      </div>

      {/* Clear Filters */}
      <button
        onClick={onClearFilters}
        className="w-full px-4 py-3 text-sm font-medium transition-colors border rounded-lg text-dark border-gray-3 hover:bg-gray-100"
      >
        Clear All Filters
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile Filter Button */}
      <button
        onClick={() => setIsMobileOpen(true)}
        className="flex items-center justify-center w-full gap-2 px-4 py-3 mb-4 text-sm font-medium border rounded-lg lg:hidden text-dark border-gray-3 hover:bg-gray-100"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
          />
        </svg>
        Filters
      </button>

      {/* Desktop Sidebar */}
      <div className="hidden lg:block">{sidebarContent}</div>

      {/* Mobile Sidebar Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="absolute top-0 left-0 w-80 h-full bg-gray-2 p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-dark">Filters</h2>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
