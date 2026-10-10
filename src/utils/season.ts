// Season start year from a product title ("26/27", "2026/27", "26-27" -> 2026; "99/00" -> 1999;
// a lone "2026" is the 25/26 season -> 2025); 0 when the title has no season
export const getSeason = (title: string) => {
  const match = title.match(/\b(?:20)?(\d{2})\s*[/-]\s*(?:20)?(\d{2})\b/);
  if (match && Number(match[2]) === (Number(match[1]) + 1) % 100) {
    // Two-digit retro seasons: "99/00" is 1999, "26/27" is 2026
    const start = Number(match[1]);
    return match[0].startsWith("20") || start < 50 ? 2000 + start : 1900 + start;
  }
  const year = title.match(/\b(20\d{2})\b/);
  return year ? Number(year[1]) - 1 : 0;
};

// Newest season first; within a season, keep the incoming order. Timestamps are unreliable after
// the product migration, so the season in the title is the source of truth.
export const sortBySeason = <T extends { title: string }>(items: T[]) => {
  const seasons = new Map(items.map((item) => [item, getSeason(item.title)]));
  return [...items].sort((a, b) => seasons.get(b)! - seasons.get(a)!);
};

// Football seasons start in July: in October 2026 the current season is 26/27 -> 2026
export const getCurrentSeason = (date = new Date()) =>
  date.getMonth() >= 6 ? date.getFullYear() : date.getFullYear() - 1;

// "26/27" label for a season start year
export const formatSeason = (season: number) =>
  `${String(season % 100).padStart(2, "0")}/${String((season + 1) % 100).padStart(2, "0")}`;
