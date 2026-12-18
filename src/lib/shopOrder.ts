import { getSeason } from "@/utils/season";

type Product = {
  title: string;
  slug: string;
  category: { slug: string } | null;
  createdAt: Date;
};

// Keep the most commercially relevant current shirts visible in the first row.
// The list mixes popular Serie A clubs with Italy so one group cannot crowd out
// the other. Products not listed here are ranked dynamically below.
const FEATURED_CURRENT_SHIRTS = [
  "juventus-away-26-27",
  "italia-figc-maglia-away-2026-27",
  "ac-milan-away-26-27",
  "maglia-italia-uomo-casa-2026-2027",
  "inter-milan-home-26-27",
  "napoli-home-26-27",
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
  return /(^|\D)(2026|2027)(\D|$)/.test(text) || /(^|\D)26\s*[-/]\s*27(\D|$)/.test(text);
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
  return product.createdAt.getTime();
}

export function compareNewestFirst(a: Product, b: Product) {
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
  // Below the current season, rank by the season in the title (25/26 before 24/25)
  return getSeason(b.title) - getSeason(a.title) || addedAt(b) - addedAt(a);
}
