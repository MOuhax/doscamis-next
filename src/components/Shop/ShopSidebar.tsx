"use client";

import { useState, useMemo } from "react";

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
  allTags: string[];
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
  allSizes: string[];
  selectedSizes: string[];
  onSizeToggle: (size: string) => void;
  onClearFilters: () => void;
};

// Category group definitions - organize categories by type
const CATEGORY_GROUPS: { title: string; icon: string; slugs: string[] }[] = [
  {
    title: "Campionati",
    icon: "🏆",
    slugs: ["serie-a", "premier-league", "la-liga", "bundesliga", "ligue-1", "eredivisie", "altri-campionati"],
  },
  {
    title: "Nazionali",
    icon: "🌍",
    slugs: ["italia", "nazionali", "world-cup-2026", "europei"],
  },
  {
    title: "Prodotti",
    icon: "👕",
    slugs: ["completi-corti", "completi-lunghi", "completini-bambino", "kids", "set-training-kit", "tute", "player-version"],
  },
  {
    title: "Speciali",
    icon: "✨",
    slugs: ["retro", "special-edition", "best-seller", "2tskits-x-corteiz", "2tskits-x-hello-kitty", "2tskits-x-stussy"],
  },
];

// Tag group definitions - customize these based on your actual tags
const TAG_GROUPS: { title: string; icon: string; keywords: string[] }[] = [
  {
    title: "Squadra",
    icon: "⚽",
    keywords: [
      "juventus", "inter", "milan", "napoli", "roma", "lazio", "atalanta", "fiorentina",
      "torino", "bologna", "udinese", "sassuolo", "empoli", "verona", "lecce", "monza",
      "cagliari", "genoa", "parma", "como", "venezia",
      "real-madrid", "barcelona", "atletico", "sevilla", "valencia",
      "manchester-united", "manchester-city", "liverpool", "chelsea", "arsenal", "tottenham",
      "bayern", "dortmund", "psg", "marseille", "lyon",
    ],
  },
  {
    title: "Tipo Maglia",
    icon: "👕",
    keywords: ["home", "away", "third", "goalkeeper", "training", "special"],
  },
  {
    title: "Manica",
    icon: "📏",
    keywords: ["short-sleeve", "long-sleeve", "manica-corta", "manica-lunga"],
  },
  {
    title: "Stagione",
    icon: "📅",
    keywords: ["2024-25", "2025-26", "2026-27", "retro"],
  },
  {
    title: "Collezione",
    icon: "🏷️",
    keywords: ["world-cup", "europei", "champions", "serie-a", "premier-league"],
  },
  {
    title: "Destinatario",
    icon: "🧒",
    keywords: ["kids", "bambino", "junior", "adult"],
  },
  {
    title: "Edizione",
    icon: "⭐",
    keywords: ["player-version", "replica", "retro", "special-edition"],
  },
];

function categorizeTag(tag: string): string {
  const tagLower = tag.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  for (const group of TAG_GROUPS) {
    if (group.keywords.some((keyword) => {
      const normalizedKeyword = keyword.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      return tagLower.includes(normalizedKeyword) || normalizedKeyword.includes(tagLower);
    })) {
      return group.title;
    }
  }
  return "Altro";
}

export default function ShopSidebar({
  categories,
  selectedCategory,
  onCategoryChange,
  allTags,
  selectedTags,
  onTagToggle,
  allSizes,
  selectedSizes,
  onSizeToggle,
  onClearFilters,
}: Props) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [expandedCategoryGroups, setExpandedCategoryGroups] = useState<string[]>(["Campionati"]);
  const [expandedTagGroups, setExpandedTagGroups] = useState<string[]>(["Squadra", "Tipo Maglia"]);

  // Group tags by type
  const groupedTags = useMemo(() => {
    const groups: Record<string, string[]> = {};

    allTags.forEach((tag) => {
      const group = categorizeTag(tag);
      if (!groups[group]) groups[group] = [];
      groups[group].push(tag);
    });

    // Sort tags within each group
    Object.keys(groups).forEach((key) => {
      groups[key].sort();
    });

    return groups;
  }, [allTags]);

  const toggleCategoryGroup = (group: string) => {
    setExpandedCategoryGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  };

  const toggleTagGroup = (group: string) => {
    setExpandedTagGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    );
  };

  // Group categories by type
  const groupedCategories = useMemo(() => {
    const groups: { title: string; icon: string; categories: typeof categories }[] = [];
    const usedSlugs = new Set<string>();

    CATEGORY_GROUPS.forEach((group) => {
      const matchingCategories = categories.filter((cat) => group.slugs.includes(cat.slug));
      if (matchingCategories.length > 0) {
        groups.push({
          title: group.title,
          icon: group.icon,
          categories: matchingCategories,
        });
        matchingCategories.forEach((cat) => usedSlugs.add(cat.slug));
      }
    });

    // Add any uncategorized categories to "Altro"
    const uncategorized = categories.filter((cat) => !usedSlugs.has(cat.slug));
    if (uncategorized.length > 0) {
      groups.push({
        title: "Altro",
        icon: "📦",
        categories: uncategorized,
      });
    }

    return groups;
  }, [categories]);

  const hasActiveFilters = selectedCategory || selectedTags.length > 0 || selectedSizes.length > 0;

  const sidebarContent = (
    <div className="space-y-4">
      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="p-4 bg-white border rounded-xl border-gray-3">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-dark">Filtri attivi</h3>
            <button
              onClick={onClearFilters}
              className="text-xs font-medium text-red-600 hover:text-red-700"
            >
              Cancella tutti
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedCategory && (
              <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[#1D2939] text-white rounded-full">
                {categories.find((c) => c.slug === selectedCategory)?.title}
                <button
                  onClick={() => onCategoryChange("")}
                  className="hover:text-red-300"
                >
                  ×
                </button>
              </span>
            )}
            {selectedTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[#1D2939] text-white rounded-full"
              >
                {tag}
                <button
                  onClick={() => onTagToggle(tag)}
                  className="hover:text-red-300"
                >
                  ×
                </button>
              </span>
            ))}
            {selectedSizes.map((size) => (
              <span
                key={size}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[#1D2939] text-white rounded-full"
              >
                Taglia {size}
                <button onClick={() => onSizeToggle(size)} className="hover:text-red-300">×</button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* All Categories Button */}
      <div className="p-4 bg-white border rounded-xl border-gray-3">
        <button
          onClick={() => onCategoryChange("")}
          className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${
            selectedCategory === ""
              ? "bg-[#1D2939] text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          🛒 Tutti i Prodotti
        </button>
      </div>

      {/* Grouped Categories */}
      {groupedCategories.map((group) => {
        const isExpanded = expandedCategoryGroups.includes(group.title);
        const selectedInGroup = group.categories.some((c) => c.slug === selectedCategory);

        return (
          <div key={group.title} className="bg-white border rounded-xl border-gray-3 overflow-hidden">
            <button
              onClick={() => toggleCategoryGroup(group.title)}
              className={`w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 ${
                selectedInGroup ? "bg-gray-50" : ""
              }`}
            >
              <div className="flex items-center gap-2">
                <span>{group.icon}</span>
                <span className="text-sm font-bold text-dark">{group.title}</span>
                {selectedInGroup && (
                  <span className="w-2 h-2 bg-[#1D2939] rounded-full"></span>
                )}
              </div>
              <svg
                className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isExpanded && (
              <ul className="px-4 pb-3 space-y-1">
                {group.categories.map((category) => (
                  <li key={category.id}>
                    <button
                      onClick={() => onCategoryChange(category.slug)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                        selectedCategory === category.slug
                          ? "bg-[#1D2939] text-white"
                          : "text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {category.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}

      {/* Tag Filters by Group */}
      {Object.entries(groupedTags).map(([group, tags]) => {
        const groupConfig = TAG_GROUPS.find((g) => g.title === group);
        const isExpanded = expandedTagGroups.includes(group);
        const selectedInGroup = tags.filter((t) => selectedTags.includes(t)).length;

        return (
          <div key={group} className="bg-white border rounded-xl border-gray-3 overflow-hidden">
            <button
              onClick={() => toggleTagGroup(group)}
              className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50"
            >
              <div className="flex items-center gap-2">
                <span>{groupConfig?.icon || "🏷️"}</span>
                <span className="text-sm font-bold text-dark">{group}</span>
                {selectedInGroup > 0 && (
                  <span className="px-1.5 py-0.5 text-xs font-bold bg-[#1D2939] text-white rounded-full">
                    {selectedInGroup}
                  </span>
                )}
              </div>
              <svg
                className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isExpanded && (
              <div className="px-4 pb-4">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => onTagToggle(tag)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                        selectedTags.includes(tag)
                          ? "bg-[#1D2939] text-white border-[#1D2939]"
                          : "bg-white text-gray-600 border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {allSizes.length > 0 && (
        <div className="bg-white border rounded-xl border-gray-3 overflow-hidden">
          <div className="p-4">
            <div className="flex items-center gap-2">
              <span>📐</span>
              <h3 className="text-sm font-bold text-dark">Taglia disponibile</h3>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {allSizes.map((size) => (
                <button
                  key={size}
                  onClick={() => onSizeToggle(size)}
                  className={`min-w-10 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors ${
                    selectedSizes.includes(size)
                      ? "bg-[#1D2939] text-white border-[#1D2939]"
                      : "bg-white text-gray-600 border-gray-300 hover:border-gray-400"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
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
        Filtri
        {hasActiveFilters && (
          <span className="px-1.5 py-0.5 text-xs font-bold bg-[#1D2939] text-white rounded-full">
            {(selectedCategory ? 1 : 0) + selectedTags.length + selectedSizes.length}
          </span>
        )}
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
              <h2 className="text-lg font-semibold text-dark">Filtri</h2>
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
