import { englishOffer, englishTitle, spanishTitle } from "../i18n/catalogue";
import { dosCamisIndex, type SearchLocale } from "./searchIndexes";
import { isKidsProduct } from "../utils/kids";
import { getFilterTeam, isNationalTeam } from "../utils/filterTeams";
import algoliasearch from "algoliasearch";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prismaDB";
import { getShirtSeason } from "../utils/season";

export type AlgoliaProductRecord = {
  objectID: string;
  title: string;
  slug: string;
  searchTerms: string[];
  kids: boolean;
  season: number;
  inStock: boolean;
  shortDescription: string;
  category: string | null;
  categorySlug: string | null;
  tags: string[];
  sku: string | null;
  price: number;
  discountedPrice: number | null;
  quantity: number;
  image: string;
  colors: string[];
  sizes: string[];
};

export const searchProductSelect = {
  id: true,
  title: true,
  slug: true,
  isActive: true,
  shortDescription: true,
  tags: true,
  sku: true,
  price: true,
  discountedPrice: true,
  quantity: true,
  category: { select: { title: true, slug: true } },
  productImages: {
    select: { url: true },
    orderBy: { order: "asc" },
    take: 1,
  },
  productVariants: {
    select: { color: true, size: true, image: true, isDefault: true },
  },
} satisfies Prisma.ProductSelect;

type SearchProduct = Prisma.ProductGetPayload<{
  select: typeof searchProductSelect;
}>;

function getAlgoliaIndex(locale: SearchLocale) {
  const appId = process.env.NEXT_PUBLIC_ALGOLIA_PROJECT_ID;
  const writeApiKey = process.env.DOSCAMIS_ALGOLIA_WRITE_API_KEY;
  const indexName = dosCamisIndex(locale);
  if (!appId || !writeApiKey || !indexName) return null;
  return algoliasearch(appId, writeApiKey).initIndex(indexName);
}

function checkCatalog() {
  if (!process.env.DOSCAMIS_CATALOG_URL || process.env.DATABASE_URL !== process.env.DOSCAMIS_CATALOG_URL) {
    throw new Error("Algolia sync requires the verified DosCamis catalog connection.");
  }
}

function unique(values: string[]) {
  return [...new Set(values.filter(Boolean))];
}

function isPlaceholderVariantValue(value: string) {
  return /^(?:default|image\s*\d+)$/i.test(value.trim());
}

const productSearchSynonyms = [
  { objectID: "kit-terms", type: "synonym" as const, synonyms: ["camiseta", "camisetas", "equipación", "equipaciones", "jersey", "jerseys", "shirt", "shirts", "kit", "kits"] },
  { objectID: "goalkeeper", type: "synonym" as const, synonyms: ["portero", "portera", "goalkeeper", "gk"] },
  { objectID: "kids", type: "synonym" as const, synonyms: ["infantil", "infantiles", "niño", "niña", "niños", "niñas", "juvenil", "junior", "kids", "kid", "youth", "children", "boys", "girls"] },
  { objectID: "home", type: "synonym" as const, synonyms: ["primera equipación", "local", "home", "casa"] },
  { objectID: "away", type: "synonym" as const, synonyms: ["segunda equipación", "visitante", "away"] },
  { objectID: "third", type: "synonym" as const, synonyms: ["tercera equipación", "third", "3rd"] },
  { objectID: "athletic", type: "synonym" as const, synonyms: ["athletic club", "athletic bilbao", "athletic de bilbao", "bilbao"] },
  { objectID: "atletico", type: "synonym" as const, synonyms: ["atlético de madrid", "atletico madrid", "atleti"] },
  { objectID: "training", type: "synonym" as const, synonyms: ["entrenamiento", "training"] },
  { objectID: "liga", type: "synonym" as const, synonyms: ["laliga", "la liga"] },
  { objectID: "inter", type: "synonym" as const, synonyms: ["inter", "inter milan", "inter milano", "internazionale"] },
  { objectID: "milan", type: "synonym" as const, synonyms: ["milan", "ac milan"] },
  { objectID: "psg", type: "synonym" as const, synonyms: ["psg", "paris saint germain", "paris saint-germain"] },
  { objectID: "barcelona", type: "synonym" as const, synonyms: ["barcellona", "barcelona", "barca"] },
  { objectID: "bayern", type: "synonym" as const, synonyms: ["bayern de múnich", "bayern munich", "bayern"] },
  { objectID: "long-sleeve", type: "synonym" as const, synonyms: ["manga larga", "long sleeve", "long sleeves"] },
  { objectID: "juventus", type: "synonym" as const, synonyms: ["juve", "juventus"] },
  { objectID: "retro", type: "synonym" as const, synonyms: ["retro", "vintage", "clásica", "classic"] },
  { objectID: "man-united", type: "synonym" as const, synonyms: ["manchester united", "manchester utd", "man united", "man utd"] },
  { objectID: "man-city", type: "synonym" as const, synonyms: ["manchester city", "man city"] },
  { objectID: "marseille", type: "synonym" as const, synonyms: ["marsella", "marseille"] },
  { objectID: "lyon", type: "synonym" as const, synonyms: ["lione", "lyon", "ol"] },
  { objectID: "italy", type: "synonym" as const, synonyms: ["italia", "italy"] },
  { objectID: "spain", type: "synonym" as const, synonyms: ["españa", "spain", "la roja", "selección española", "selección de españa", "spagna"] },
  { objectID: "germany", type: "synonym" as const, synonyms: ["alemania", "germany", "deutschland"] },
  { objectID: "france", type: "synonym" as const, synonyms: ["francia", "france"] },
  { objectID: "brazil", type: "synonym" as const, synonyms: ["brasile", "brazil", "brasil"] },
  { objectID: "portugal", type: "synonym" as const, synonyms: ["portogallo", "portugal"] },
  { objectID: "england", type: "synonym" as const, synonyms: ["inglaterra", "england"] },
  { objectID: "netherlands", type: "synonym" as const, synonyms: ["países bajos", "holanda", "netherlands", "holland"] },
  { objectID: "japan", type: "synonym" as const, synonyms: ["japón", "japan"] },
  { objectID: "belgium", type: "synonym" as const, synonyms: ["bélgica", "belgium"] },
  { objectID: "mexico", type: "synonym" as const, synonyms: ["méxico", "méjico"] },
  { objectID: "norway", type: "synonym" as const, synonyms: ["noruega", "norway"] },
  { objectID: "usa", type: "synonym" as const, synonyms: ["estados unidos", "usa", "united states"] },
];

// Titles write the season as "26/27", "2026/27" or "2026"; shoppers type any of them, or one year
function seasonTerms(title: string) {
  const season = getShirtSeason(title);
  if (!season) return [];
  const short = (year: number) => String(year % 100).padStart(2, "0");
  return [`${short(season)}/${short(season + 1)}`, `${season}/${short(season + 1)}`, `${season}/${season + 1}`];
}

export function productToAlgoliaRecord(
  product: SearchProduct,
  locale: SearchLocale,
): AlgoliaProductRecord {
  const defaultVariant =
    product.productVariants.find((variant) => variant.isDefault) ??
    product.productVariants.find((variant) => Boolean(variant.image)) ??
    product.productVariants[0];

  const translate = locale === "es" ? spanishTitle : englishTitle;
  const title = locale === "es" ? spanishTitle(product.title) : englishTitle(product.title)
    .replace(/\bAtletico Bilbao\b/gi, "Athletic Bilbao")
    .replace(/\bBetis Seville\b/gi, "Real Betis")
    .replace(/\bEspagne\b/gi, "Spain")
    .replace(/\bBule\b/g, "Blue")
    .replace(/\b(20\d\d)(\d\d)\b/g, "$1/$2");
  const kids = isKidsProduct(product);
  const team = getFilterTeam(product.title, product.slug);
  // Supplier tags include a club's country and sometimes its rival's name.
  // Keep national-team searches focused on that country's kits.
  const tags = product.tags.filter(tag => {
    if (team === "Real Betis" && /betis (sevilla|siviglia)/i.test(tag)) return false;
    const country = getFilterTeam(tag);
    return !country || !isNationalTeam(country) || country === team;
  });
  const terms = [
    ...seasonTerms(product.title),
    ...(team ? [spanishTitle(team), englishTitle(team)] : []),
    ...(kids ? ["infantil", "kids"] : []),
    ...(product.category?.slug === "la-liga" ? ["LaLiga"] : []),
    ...(/\bcamiseta\b/i.test(product.title) ? ["shirt", "camiseta"] : []),
  ];

  return {
    objectID: product.id,
    title,
    slug: product.slug,
    searchTerms: unique(terms),
    season: getShirtSeason(product.title),
    kids,
    inStock: product.quantity > 0,
    shortDescription: locale === "es" ? product.shortDescription : `Shop ${title} at DosCamis. ${englishOffer}`,
    category: product.category ? translate(product.category.title) : null,
    categorySlug: product.category?.slug ?? null,
    tags: unique(tags.map(translate)),
    sku: product.sku,
    price: product.price.toNumber(),
    discountedPrice: product.discountedPrice?.toNumber() ?? null,
    quantity: product.quantity,
    image:
      product.productImages[0]?.url ??
      defaultVariant?.image ??
      "/images/no-image.svg",
    colors: unique(product.productVariants.map((variant) => translate(variant.color)))
      .filter((value) => !isPlaceholderVariantValue(value)),
    sizes: unique(product.productVariants.map((variant) => variant.size))
      .filter((value) => !isPlaceholderVariantValue(value)),
  };
}

function configuredIndexes() {
  return (["es", "en"] as const).flatMap(locale => {
    const index = getAlgoliaIndex(locale);
    return index ? [{ locale, index }] : [];
  });
}

/** Keeps one Algolia record aligned with the database after an admin mutation. */
export async function syncProductToAlgolia(productId: string) {
  const indexes = configuredIndexes();
  if (!indexes.length) return { configured: false } as const;
  checkCatalog();

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: searchProductSelect,
  });

  for (const { index, locale } of indexes) {
    if (!product || !product.isActive) {
      await index.deleteObject(productId);
    } else {
      await index.saveObject(productToAlgoliaRecord(product, locale));
    }
  }

  return { configured: true } as const;
}

export async function removeProductFromAlgolia(productId: string) {
  const indexes = configuredIndexes();
  if (!indexes.length) return { configured: false } as const;
  checkCatalog();
  for (const { index } of indexes) await index.deleteObject(productId);
  return { configured: true } as const;
}

/** Applies the search settings and synonyms below, leaving the product records alone. */
export async function applyAlgoliaSettings(locale: SearchLocale = "es") {
  const index = getAlgoliaIndex(locale);
  if (!index) {
    throw new Error(
      "Missing DosCamis Algolia credentials or unexpected index name.",
    );
  }

  await index.setSettings({
    searchableAttributes: [
      "title",
      "unordered(searchTerms)",
      "unordered(category)",
      "unordered(tags)",
      "unordered(sku)",
      "unordered(shortDescription)",
      "unordered(colors)",
      "unordered(sizes)",
    ],
    attributesForFaceting: [
      "searchable(category)",
      "filterOnly(categorySlug)",
      "searchable(tags)",
      "searchable(sizes)",
      "searchable(colors)",
      "filterOnly(quantity)",
    ],
    customRanking: ["desc(inStock)", "desc(season)", "asc(kids)"],
    attributesToSnippet: ["shortDescription:18"],
    typoTolerance: true,
    // "Spain" must not match "Saint-Germain" or a design called "Pain".
    disableTypoToleranceOnWords: ["spain", "españa", "athletic", "atlético"],
    // With typos allowed on 4 letters, "como" matched every "uomo" and "mali" every "maglia"
    minWordSizefor1Typo: 5,
    // "2014" is not a misspelt "2024"
    allowTyposOnNumericTokens: false,
    // "acr mssaina" drops its last word instead of showing an empty page. Not "allOptional":
    // that matches any single word, so "xyzabc maglia" returned the whole catalogue
    removeWordsIfNoResults: "lastWords",
    indexLanguages: [locale],
    queryLanguages: [locale],
    ignorePlurals: true,
    removeStopWords: true,
  }).wait();

  await index.saveSynonyms(productSearchSynonyms, {
    replaceExistingSynonyms: true,
  }).wait();
}

/** Replaces the index with the current public catalog and applies search settings. */
export async function rebuildAlgoliaProductIndex(locale: SearchLocale = "es") {
  const index = getAlgoliaIndex(locale);
  if (!index) {
    throw new Error(
      "Missing DosCamis Algolia credentials or unexpected index name.",
    );
  }

  checkCatalog();
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: searchProductSelect,
  });

  if (!products.length) throw new Error("Refusing to replace an index with an empty catalog.");
  await applyAlgoliaSettings(locale);

  // Built in a temporary index and swapped in, so shoppers never search an empty catalogue
  await index.replaceAllObjects(products.map(product => productToAlgoliaRecord(product, locale)), { safe: true });

  return products.length;
}
