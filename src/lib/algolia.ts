import { englishTitle, productDescription } from "../i18n/catalogue";
import type { Locale } from "../i18n/routes";
import algoliasearch from "algoliasearch";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prismaDB";
import { getShirtSeason } from "../utils/season";

export type AlgoliaProductRecord = {
  objectID: string;
  title: string;
  slug: string;
  searchTerms: string[];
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

const searchProductSelect = {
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

function getAlgoliaIndex(locale: Locale) {
  const appId = process.env.NEXT_PUBLIC_ALGOLIA_PROJECT_ID;
  const writeApiKey = process.env.ALGOLIA_WRITE_API_KEY;
  const italian = process.env.NEXT_PUBLIC_ALGOLIA_INDEX;
  const indexName = locale === "en" ? process.env.NEXT_PUBLIC_ALGOLIA_INDEX_EN : italian;
  if (locale === "en" && indexName && indexName === italian) {
    throw new Error("The English Algolia index must have a distinct name.");
  }

  if (!appId || !writeApiKey || !indexName) return null;

  return algoliasearch(appId, writeApiKey).initIndex(indexName);
}

function unique(values: string[]) {
  return [...new Set(values.filter(Boolean))];
}

function isPlaceholderVariantValue(value: string) {
  return /^(?:default|image\s*\d+)$/i.test(value.trim());
}

const productSearchSynonyms = [
  { objectID: "kit-terms", type: "synonym" as const, synonyms: ["maglia", "jersey", "shirt", "kit"] },
  { objectID: "goalkeeper", type: "synonym" as const, synonyms: ["portiere", "goalkeeper", "gk"] },
  { objectID: "kids", type: "synonym" as const, synonyms: ["bambino", "bambini", "bimbo", "bimbi", "ragazzo", "kids", "youth", "junior"] },
  { objectID: "home", type: "synonym" as const, synonyms: ["casa", "home", "prima maglia"] },
  { objectID: "away", type: "synonym" as const, synonyms: ["trasferta", "away", "seconda maglia"] },
  { objectID: "third", type: "synonym" as const, synonyms: ["terza", "third", "3rd"] },
  { objectID: "inter", type: "synonym" as const, synonyms: ["inter", "inter milan", "inter milano", "internazionale"] },
  { objectID: "milan", type: "synonym" as const, synonyms: ["milan", "ac milan"] },
  { objectID: "psg", type: "synonym" as const, synonyms: ["psg", "paris saint germain", "paris saint-germain"] },
  { objectID: "barcelona", type: "synonym" as const, synonyms: ["barcellona", "barcelona", "barca"] },
  { objectID: "bayern", type: "synonym" as const, synonyms: ["bayern monaco", "bayern munich", "bayern"] },
  { objectID: "long-sleeve", type: "synonym" as const, synonyms: ["manica lunga", "maniche lunghe", "long sleeve", "long sleeves"] },
  { objectID: "juventus", type: "synonym" as const, synonyms: ["juve", "juventus"] },
  { objectID: "retro", type: "synonym" as const, synonyms: ["retro", "vintage", "storica"] },
  { objectID: "man-united", type: "synonym" as const, synonyms: ["manchester united", "manchester utd", "man united", "man utd"] },
  { objectID: "man-city", type: "synonym" as const, synonyms: ["manchester city", "man city"] },
  { objectID: "marseille", type: "synonym" as const, synonyms: ["marsiglia", "marseille"] },
  { objectID: "lyon", type: "synonym" as const, synonyms: ["lione", "lyon", "ol"] },
  { objectID: "italy", type: "synonym" as const, synonyms: ["italia", "italy"] },
  { objectID: "spain", type: "synonym" as const, synonyms: ["spagna", "spain"] },
  { objectID: "germany", type: "synonym" as const, synonyms: ["germania", "germany"] },
  { objectID: "france", type: "synonym" as const, synonyms: ["francia", "france"] },
  { objectID: "brazil", type: "synonym" as const, synonyms: ["brasile", "brazil", "brasil"] },
  { objectID: "portugal", type: "synonym" as const, synonyms: ["portogallo", "portugal"] },
  { objectID: "england", type: "synonym" as const, synonyms: ["inghilterra", "england"] },
  { objectID: "netherlands", type: "synonym" as const, synonyms: ["olanda", "paesi bassi", "netherlands", "holland"] },
  { objectID: "japan", type: "synonym" as const, synonyms: ["giappone", "japan"] },
  { objectID: "belgium", type: "synonym" as const, synonyms: ["belgio", "belgium"] },
  { objectID: "mexico", type: "synonym" as const, synonyms: ["messico", "mexico"] },
  { objectID: "norway", type: "synonym" as const, synonyms: ["norvegia", "norway"] },
  { objectID: "usa", type: "synonym" as const, synonyms: ["usa", "stati uniti"] },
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
): AlgoliaProductRecord {
  const defaultVariant =
    product.productVariants.find((variant) => variant.isDefault) ??
    product.productVariants.find((variant) => Boolean(variant.image)) ??
    product.productVariants[0];

  return {
    objectID: product.id,
    title: product.title,
    slug: product.slug,
    searchTerms: seasonTerms(product.title),
    shortDescription: product.shortDescription,
    category: product.category?.title ?? null,
    categorySlug: product.category?.slug ?? null,
    tags: product.tags,
    sku: product.sku,
    price: product.price.toNumber(),
    discountedPrice: product.discountedPrice?.toNumber() ?? null,
    quantity: product.quantity,
    image:
      product.productImages[0]?.url ??
      defaultVariant?.image ??
      "/images/no-image.svg",
    colors: unique(product.productVariants.map((variant) => variant.color))
      .filter((value) => !isPlaceholderVariantValue(value)),
    sizes: unique(product.productVariants.map((variant) => variant.size))
      .filter((value) => !isPlaceholderVariantValue(value)),
  };
}

function localisedRecord(product: SearchProduct, locale: Locale) {
  const record = productToAlgoliaRecord(product);
  if (locale === "it") return record;
  return {
    ...record,
    title: englishTitle(record.title),
    category: record.category && englishTitle(record.category),
    shortDescription: productDescription(record.title),
    tags: record.tags.map(englishTitle),
    colors: record.colors.map(englishTitle),
  };
}

function configuredIndexes() {
  return (["it", "en"] as const).flatMap(locale => {
    const index = getAlgoliaIndex(locale);
    return index ? [{ locale, index }] : [];
  });
}

/** Keeps one Algolia record aligned with the database after an admin mutation. */
export async function syncProductToAlgolia(productId: string) {
  const indexes = configuredIndexes();
  if (!indexes.length) return { configured: false } as const;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: searchProductSelect,
  });

  for (const { index, locale } of indexes) {
    if (!product || !product.isActive) {
      await index.deleteObject(productId);
    } else {
      await index.saveObject(localisedRecord(product, locale));
    }
  }

  return { configured: true } as const;
}

export async function removeProductFromAlgolia(productId: string) {
  const indexes = configuredIndexes();
  if (!indexes.length) return { configured: false } as const;
  for (const { index } of indexes) await index.deleteObject(productId);
  return { configured: true } as const;
}

/** Applies the search settings and synonyms below, leaving the product records alone. */
export async function applyAlgoliaSettings(locale: Locale = "it") {
  const index = getAlgoliaIndex(locale);
  if (!index) {
    throw new Error(
      "Algolia is not configured. Set NEXT_PUBLIC_ALGOLIA_PROJECT_ID, ALGOLIA_WRITE_API_KEY, and NEXT_PUBLIC_ALGOLIA_INDEX.",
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
    customRanking: ["desc(quantity)"],
    attributesToSnippet: ["shortDescription:18"],
    typoTolerance: true,
    // With typos allowed on 4 letters, "como" matched every "uomo" and "mali" every "maglia"
    minWordSizefor1Typo: 5,
    // "2014" is not a misspelt "2024"
    allowTyposOnNumericTokens: false,
    // "acr mssaina" drops its last word instead of showing an empty page. Not "allOptional":
    // that matches any single word, so "xyzabc maglia" returned the whole catalogue
    removeWordsIfNoResults: "lastWords",
    // "maglia del milan" means "maglia milan"; the store is searched in both languages
    queryLanguages: ["it", "en"],
    ignorePlurals: true,
    removeStopWords: true,
  }).wait();

  await index.saveSynonyms(productSearchSynonyms, {
    replaceExistingSynonyms: true,
  }).wait();
}

/** Replaces the index with the current public catalog and applies search settings. */
export async function rebuildAlgoliaProductIndex(locale: Locale = "it") {
  const index = getAlgoliaIndex(locale);
  if (!index) {
    throw new Error(
      "Algolia is not configured. Set NEXT_PUBLIC_ALGOLIA_PROJECT_ID, ALGOLIA_WRITE_API_KEY, and NEXT_PUBLIC_ALGOLIA_INDEX.",
    );
  }

  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: searchProductSelect,
  });

  await applyAlgoliaSettings(locale);

  // Built in a temporary index and swapped in, so shoppers never search an empty catalogue
  await index.replaceAllObjects(products.map(product => localisedRecord(product, locale)), { safe: true });

  return products.length;
}
