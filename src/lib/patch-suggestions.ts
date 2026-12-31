import { catalogueSource } from "../i18n/catalogueSource";
import { getPatchBySlug, type ProductPatch } from "@/lib/patches";

type SuggestionRule = {
  keywords: string[];
  slugs: string[];
};

// First matching rule wins. Keywords are matched against the product title and category.
const SUGGESTION_RULES: SuggestionRule[] = [
  {
    keywords: ["real madrid"],
    slugs: ["la-liga-23-24", "champions-league-foundation", "champions-league-14", "respect"],
  },
  {
    keywords: ["barcelona", "barça", "barca", "atletico", "sevilla", "valencia", "betis", "villarreal"],
    slugs: ["la-liga-23-24", "champions-league-foundation", "respect", "la-liga-21-22"],
  },
  {
    keywords: [
      "inter", "internazionale", "juventus", "juve", "napoli", "roma", "lazio", "atalanta", "fiorentina", "torino",
      "bologna", "genoa", "sampdoria", "udinese", "cagliari", "lecce", "como", "parma", "verona",
      "monza", "empoli", "serie a",
    ],
    slugs: ["serie-a-2024-25", "champions-league-foundation", "scudetto", "coppa-italia"],
  },
  {
    // After the Serie A rule so "Inter Milan" does not match here
    keywords: ["milan"],
    slugs: ["serie-a-2024-25", "champions-league-7", "fondazione-milan", "scudetto"],
  },
  {
    keywords: [
      "manchester", "liverpool", "arsenal", "chelsea", "tottenham", "newcastle", "aston villa",
      "west ham", "everton", "premier",
    ],
    slugs: ["premier-league-2021-22", "champions-league-foundation", "respect", "uefa-europa-league-23-24"],
  },
  {
    keywords: ["psg", "paris", "marseille", "lyon", "monaco", "lille", "ligue"],
    slugs: ["ligue-1-23-24", "champions-league-foundation", "respect", "uefa-supercup"],
  },
  {
    keywords: ["bayern", "dortmund", "leverkusen", "leipzig", "bundesliga"],
    slugs: ["bundesliga-23-24", "champions-league-foundation", "respect", "uefa-supercup"],
  },
  {
    keywords: ["mundial", "portugal", "mondiali", "world cup", "nazionale", "italia", "argentina", "brasile", "francia", "germania", "spagna", "portogallo", "inghilterra"],
    slugs: ["patch-world-cup-2026", "fifa", "mexico-vs-canada"],
  },
];

const DEFAULT_SLUGS = ["serie-a-2024-25", "champions-league-foundation", "scudetto", "respect"];

function matches(haystack: string, keyword: string) {
  return new RegExp(`(^|[^a-z])${keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`).test(haystack);
}

export function getSuggestedPatches(productTitle: string, categoryTitle?: string | null): ProductPatch[] {
  const haystack = `${productTitle} ${catalogueSource(productTitle)} ${catalogueSource(categoryTitle ?? "")}`.toLowerCase();
  const rule = SUGGESTION_RULES.find(({ keywords }) => keywords.some((keyword) => matches(haystack, keyword)));
  const slugs = rule?.slugs ?? DEFAULT_SLUGS;
  return slugs.map(getPatchBySlug).filter((patch): patch is ProductPatch => Boolean(patch));
}
