import algoliasearch from "algoliasearch";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prismaDB";

export type AlgoliaProductRecord = {
  objectID: string;
  title: string;
  slug: string;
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

function getAlgoliaIndex() {
  const appId = process.env.NEXT_PUBLIC_ALGOLIA_PROJECT_ID;
  const writeApiKey = process.env.ALGOLIA_WRITE_API_KEY;
  const indexName = process.env.NEXT_PUBLIC_ALGOLIA_INDEX;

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
  { objectID: "kids", type: "synonym" as const, synonyms: ["bambino", "bambini", "kids", "junior"] },
  { objectID: "home", type: "synonym" as const, synonyms: ["casa", "home", "prima maglia"] },
  { objectID: "away", type: "synonym" as const, synonyms: ["trasferta", "away", "seconda maglia"] },
  { objectID: "third", type: "synonym" as const, synonyms: ["terza", "third", "3rd"] },
  { objectID: "inter", type: "synonym" as const, synonyms: ["inter", "inter milan", "internazionale"] },
  { objectID: "milan", type: "synonym" as const, synonyms: ["milan", "ac milan"] },
  { objectID: "psg", type: "synonym" as const, synonyms: ["psg", "paris saint germain", "paris saint-germain"] },
  { objectID: "barcelona", type: "synonym" as const, synonyms: ["barcellona", "barcelona", "barca"] },
  { objectID: "bayern", type: "synonym" as const, synonyms: ["bayern monaco", "bayern munich", "bayern"] },
  { objectID: "long-sleeve", type: "synonym" as const, synonyms: ["manica lunga", "long sleeve", "long sleeves"] },
];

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

/** Keeps one Algolia record aligned with the database after an admin mutation. */
export async function syncProductToAlgolia(productId: string) {
  const index = getAlgoliaIndex();
  if (!index) return { configured: false } as const;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: searchProductSelect,
  });

  if (!product || !product.isActive) {
    await index.deleteObject(productId);
  } else {
    await index.saveObject(productToAlgoliaRecord(product));
  }

  return { configured: true } as const;
}

export async function removeProductFromAlgolia(productId: string) {
  const index = getAlgoliaIndex();
  if (!index) return { configured: false } as const;
  await index.deleteObject(productId);
  return { configured: true } as const;
}

/** Replaces the index with the current public catalog and applies search settings. */
export async function rebuildAlgoliaProductIndex() {
  const index = getAlgoliaIndex();
  if (!index) {
    throw new Error(
      "Algolia is not configured. Set NEXT_PUBLIC_ALGOLIA_PROJECT_ID, ALGOLIA_WRITE_API_KEY, and NEXT_PUBLIC_ALGOLIA_INDEX.",
    );
  }

  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: searchProductSelect,
  });

  await index.setSettings({
    searchableAttributes: [
      "title",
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
  });

  await index.saveSynonyms(productSearchSynonyms, {
    replaceExistingSynonyms: true,
  });

  await index.clearObjects().wait();
  await index.saveObjects(products.map(productToAlgoliaRecord)).wait();

  return products.length;
}
