"use client";

type Props = {
  totalProducts: number;
  sortBy: string;
  onSortChange: (sort: string) => void;
};

const sortOptions = [
  { value: "newest", label: "Novità / aggiunti di recente" },
  { value: "oldest", label: "Meno recenti" },
  { value: "price-low", label: "Prezzo: dal più basso" },
  { value: "price-high", label: "Prezzo: dal più alto" },
  { value: "popular", label: "Più popolari" },
];

export default function ShopToolbar({
  totalProducts,
  sortBy,
  onSortChange,
}: Props) {
  return (
    <div className="flex flex-col gap-4 p-4 mb-6 bg-white border rounded-xl border-gray-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Product Count */}
      <p className="text-sm text-gray-600">
        <span className="font-semibold text-dark">{totalProducts}</span>{" "}
        prodotti
      </p>

      {/* Sort Dropdown */}
      <div className="flex items-center gap-2">
        <label htmlFor="sort" className="text-sm text-gray-600 whitespace-nowrap">
          Ordina per:
        </label>
        <select
          id="sort"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="px-3 py-2 text-sm border rounded-lg border-gray-3 text-dark focus:outline-none focus:ring-2 focus:ring-blue focus:border-transparent"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
