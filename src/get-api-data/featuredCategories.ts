import { unstable_cache } from "next/cache";
import { pinPriority } from "@/lib/categoryPriority";
import { HIDE_FROM_LISTINGS_TAG } from "@/lib/listingVisibility";
import { prisma } from "@/lib/prismaDB";
import { readCatalogue } from "@/lib/readCatalogue";
import { isKidsProduct, KIDS_CATEGORY_SLUG } from "@/utils/kids";
import { shopCollections } from "@/utils/shopCollections";

// WooCommerce, Mar 2025 – Sep 2026. These collections each accounted for at
// least 2% of 34,538 units (processing/completed orders over €1, matched by
// product slug or title, kids grouped separately). Kids moved up from sixth
// after placing second in the Dec 2026 90-day paid sales report.
const covers = [
  ["serie-a", "juventus-maglia-home-2026-27"],
  ["retro", "roma-92-93-home"],
  [KIDS_CATEGORY_SLUG, "inter-milan-completino-bambino-home-2026-27"],
  ["la-liga", "barcellona-25-26-home"],
  ["premier-league", "manchester-united-maglia-home-2026-27"],
  ["nazionali", "italia-figc-maglia-home-2025-27"],
  ["special-edition", "inter-special-edition"],
  ["2tskits-x-stussy", "brasil-1998-x-stussy"],
] as const;

async function loadFeaturedCategories() {
  // Match the destination grids, including kids filed under leagues and
  // national shirts filed under tournaments, retro or special editions.
  const products = await prisma.product.findMany({
    where: { isActive: true, NOT: { tags: { has: HIDE_FROM_LISTINGS_TAG } } },
    select: {
      slug: true, title: true, quantity: true,
      category: { select: { slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const listings = products.map(product => ({
    slug: product.slug,
    quantity: product.quantity,
    collections: isKidsProduct(product)
      ? [KIDS_CATEGORY_SLUG]
      : shopCollections(product.title, product.slug, product.category?.slug),
  }));

  // Fetch only the chosen covers and a recent alternative in case a
  // featured design sells out, loses its photo or leaves the collection.
  const cards = covers.flatMap(([slug, preferred]) => {
    const group = listings.filter(item => item.collections.includes(slug));
    const available = group.filter(item => item.quantity > 0);
    if (!available.length) return [];
    const candidates = pinPriority(available, [preferred]).slice(0, 2).map(item => item.slug);
    return [{ slug, count: group.length, candidates }];
  });

  if (!cards.length) return [];
  const photos = await prisma.product.findMany({
    where: { slug: { in: cards.flatMap(card => card.candidates) } },
    select: {
      slug: true,
      productImages: { take: 1, orderBy: { order: "asc" }, select: { url: true } },
    },
  });
  const images = new Map(photos.map(product => [product.slug, product.productImages[0]?.url]));
  return cards.map(({ slug, count, candidates }) => ({
    slug, count, image: candidates.map(candidate => images.get(candidate)).find(Boolean),
  }));
}

export const getFeaturedCategories = unstable_cache(
  () => readCatalogue(loadFeaturedCategories),
  ["featured-categories-v1", JSON.stringify(covers)],
  { tags: ["products", "categories"], revalidate: 300 },
);

export type FeaturedCategory = Awaited<ReturnType<typeof getFeaturedCategories>>[number];
