import { prisma } from "@/lib/prismaDB";
import { Prisma } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { getDemand } from "./sales";
import { bundlePicks, byDemand, designKey, menuClubs, rankCollection } from "@/lib/merchandising";
import { productCard, shopCards } from "@/lib/productCard";
import { getClub, getClubSlug } from "@/utils/clubs";
import { isKidsProduct, KIDS_CATEGORY_SLUG } from "@/utils/kids";
import { SEASON_COLLECTION } from "@/utils/seasonCollection";
import { shopCollections, SPANISH_COLLECTION_ORDER, SPAIN_COLLECTION, SPAIN_TEAM, spainPriority } from "@/utils/shopCollections";
import { getFilterTeam, getTeamIcon } from "@/utils/filterTeams";
import { CATEGORY_PRIORITY_SLUGS, pinPriority } from "@/lib/categoryPriority";
import { HIDE_FROM_LISTINGS_TAG } from "@/lib/listingVisibility";

// get product for id and title 
export const getProductsIdAndTitle = unstable_cache(
  async () => {
    return await prisma.product.findMany({
      where: { isActive: true },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
      },
    });
  },
  ['products'], { tags: ['products'] }
);

// get new arrival product
export const getNewArrivalsProduct = unstable_cache(
  async () => {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        shortDescription: true,
        price: true,
        discountedPrice: true,
        slug: true,
        quantity: true,
        updatedAt: true,
        productVariants: {
          select: {
            image: true,
            color: true,
            size: true,
            isDefault: true
          }
        },
        productImages: {
          select: {
            url: true,
            alt: true,
            order: true,
          },
          orderBy: {
            order: "asc",
          },
        },
        _count: {
          select: {
            reviews: {
              where:{
                isApproved: true
              }
            },
          }
        }
      },
      take: 8
    });
    return products.map(({ _count, ...item }) => ({
      ...item,
      reviews: _count.reviews,
      price: item.price.toNumber(),
      discountedPrice: item?.discountedPrice ? item.discountedPrice.toNumber() : null
    }))
  },
  ['products'], { tags: ['products'] }
);

// Static priority slugs for best sellers - update via: npx tsx scripts/sync-best-sellers.ts
// Last synced: 2026-09-17 from WooCommerce (25/26 season data)
// These are displayed first in order, then other products follow
const BEST_SELLER_PRIORITY_SLUGS = [
  "25-26-juventus-third", // 1. 25/26 Juventus Third - 1845 sales
  "25-26-ac-milan-home", // 2. 25/26 AC Milan Home - 1362 sales
  "25-26-juventus-home", // 3. 25/26 Juventus Home - 1338 sales
  "como-home-25-26", // 4. Como Home 25/26 - 1299 sales
  "25-26-roma-third", // 5. 25/26 Roma Third - 1254 sales
  "inter-25-26-home", // 6. Inter 25/26 Home - 1239 sales
  "palermo-25-26-home", // 7. Palermo 25/26 Home - 803 sales
  "25-26-ac-milan-away", // 8. 25/26 AC Milan Away - 753 sales
  "roma-25-26-home", // 9. Roma 25/26 Home - 743 sales
  "napoli-25-26-home", // 10. Napoli 25/26 Home - 604 sales
  "real-madrid-25-26-home", // 11. Real Madrid 25/26 Home - 524 sales
  "palermo-25-26-away", // 12. Palermo 25/26 Away - 472 sales
  "barcellona-25-26-home", // 13. Barcellona 25/26 Home - 453 sales
  "napoli-25-26-away", // 14. Napoli 25/26 Away - 435 sales
  "palermo-25-26-third", // 15. Palermo 25/26 Third - 435 sales
];

// get best selling product - uses static priority list + review count fallback
export const getBestSellingProducts = unstable_cache(
  async () => {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: {
        id: true,
        title: true,
        shortDescription: true,
        price: true,
        discountedPrice: true,
        slug: true,
        quantity: true,
        updatedAt: true,
        productVariants: {
          select: {
            image: true,
            color: true,
            size: true,
            isDefault: true,
          },
        },
        productImages: {
          select: {
            url: true,
            alt: true,
            order: true,
          },
          orderBy: {
            order: "asc",
          },
        },
        _count: {
          select: {
            reviews: {
              where: {
                isApproved: true,
              },
            },
          },
        },
      },
      orderBy: {
        reviews: {
          _count: "desc",
        },
      },
      take: 30, // Fetch more to allow priority sorting
    });

    // Sort by priority list first, then by reviews
    const priorityMap = new Map(
      BEST_SELLER_PRIORITY_SLUGS.map((slug, index) => [slug, index])
    );

    const sortedProducts = [...products].sort((a, b) => {
      const priorityA = priorityMap.get(a.slug) ?? 999;
      const priorityB = priorityMap.get(b.slug) ?? 999;
      if (priorityA !== priorityB) return priorityA - priorityB;
      // Same priority = sort by reviews
      return 0; // Already sorted by reviews from DB
    });

    return sortedProducts.slice(0, 6).map(({ _count, ...item }) => ({
      ...item,
      reviews: _count.reviews,
      price: item.price.toNumber(),
      discountedPrice: item?.discountedPrice ? item.discountedPrice.toNumber() : null,
    }));
  },
  ["products"],
  { tags: ["products"] }
);

// get latest product
export const getLatestProducts = unstable_cache(
  async () => {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: {
        id: true,
        title: true,
        shortDescription: true,
        price: true,
        discountedPrice: true,
        slug: true,
        quantity: true,
        updatedAt: true,
        productVariants: {
          select: {
            image: true,
            color: true,
            size: true,
            isDefault: true
          }
        },
        productImages: {
          select: {
            url: true,
            alt: true,
            order: true,
          },
          orderBy: {
            order: "asc",
          },
        },
        _count: {
          select: {
            reviews: {
              where: {
                isApproved: true
              }
            }
          }
        }
      },
      orderBy: [
        { reviews: { _count: "desc" } },
        { updatedAt: "desc" },
      ],
      take: 3
    });
    return products.map(({ _count, ...item }) => ({
      ...item,
      reviews: _count.reviews, // Extract review count
      price: item.price.toNumber(),
      discountedPrice: item?.discountedPrice ? item.discountedPrice.toNumber() : null
    }));
  },
  ['products'], { tags: ['products'] }
);


// GET ALL PRODUCTS
export const getAllProducts = unstable_cache(
  async (
    orderBy: { updatedAt?: Prisma.SortOrder } | { reviews: { _count: Prisma.SortOrder } } = { updatedAt: 'desc' }
  ) => {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy,
      select: {
        id: true,
        title: true,
        shortDescription: true,
        price: true,
        discountedPrice: true,
        slug: true,
        quantity: true,
        updatedAt: true,
        productVariants: {
          select: {
            image: true,
            color: true,
            size: true,
            isDefault: true
          }
        },
        productImages: {
          select: {
            url: true,
            alt: true,
            order: true,
          },
          orderBy: {
            order: "asc",
          },
        },
        _count: {
          select: {
            reviews: {
              where: {
                isApproved: true
              }
            }
          }
        }
      },
    })
    return products.map(({ _count, ...item }) => ({
      ...item,
      reviews: _count.reviews, // Extract review count
      price: item.price.toNumber(),
      discountedPrice: item?.discountedPrice ? item.discountedPrice.toNumber() : null
    }));
  },
  ['products'], { tags: ['products'] }
);

// GET PRODUCT BY SLUG
export const getProductBySlug = async (slug: string) => {
  const product = await prisma.product.findFirst({
    where: { slug, isActive: true },
    select: {
      id: true,
      title: true,
      shortDescription: true,
      description: true,
      price: true,
      discountedPrice: true,
      slug: true,
      quantity: true,
      updatedAt: true,
      category: {
        select: {
          title: true,
          slug: true,
        },
      },
      productVariants: {
        select: {
          image: true,
          color: true,
          size: true,
          isDefault: true
        }
      },
      productImages: {
        select: {
          url: true,
          alt: true,
          order: true,
        },
        orderBy: {
          order: "asc",
        },
      },
      _count: {
        select: {
          reviews: {
            where: {
              isApproved: true
            }
          }
        }
      },
      additionalInformation: {
        select: {
          name: true,
          description: true
        }
      },
      customAttributes: {
        select: {
          attributeName: true,
          attributeValues: {
            select: {
              id: true,
              title: true
            }
          }
        }
      },
      body: true,
      reviews: {
        where: {
          isApproved: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          name: true,
          comment: true,
          ratings: true,
          createdAt: true,
        }
      },
      tags: true,
      offers: true,
      sku: true,
    },
  });

  if (!product) {
    return null;
  }

  const transformProduct = {
    ...product,
    price: product.price.toNumber(),
    discountedPrice: product.discountedPrice ? product.discountedPrice.toNumber() : null,
    reviewCount: product._count.reviews,
  }
  return transformProduct;
}

// GET PRODUCT BY ID
export const getProductById = async (productId: string) => {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      productVariants: true,
      additionalInformation: {
        select: {
          name: true,
          description: true,
        },
      },
      customAttributes: {
        select: {
          attributeName: true,
          attributeValues: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      },
    },
  })
  const transformProduct = {
    ...product,
    price: product?.price.toNumber(),
    discountedPrice: product?.discountedPrice ? product.discountedPrice.toNumber() : null
  }
  return transformProduct;
};


// Share one small catalogue across product pages, then hydrate only the
// recommended cards. ISO timestamps from the data cache must be rehydrated.
const bundleCandidates = unstable_cache(async () => {
  const items = await prisma.product.findMany({
    where: { isActive: true, quantity: { gt: 0 }, NOT: { tags: { has: HIDE_FROM_LISTINGS_TAG } } },
    select: {
      id: true, title: true, slug: true, quantity: true, createdAt: true,
      category: { select: { slug: true } },
    },
    orderBy: { slug: "asc" },
  });
  return items.map(item => ({ ...item, createdAt: item.createdAt.getTime() }));
}, ["product-bundle-candidates-v1"], { tags: ["products"], revalidate: 300 });

export const getBundleProducts = unstable_cache(
  async (title: string, slug: string, categorySlug?: string) => {
    const [items, demand] = await Promise.all([bundleCandidates(), getDemand()]);
    const picks = bundlePicks(
      { title, slug, category: categorySlug ? { slug: categorySlug } : null },
      items.map(item => ({ ...item, createdAt: new Date(item.createdAt) })),
      demand
    );
    const rows = await prisma.product.findMany({
      where: {
        id: { in: picks.map(item => item.id) },
        isActive: true, quantity: { gt: 0 }, NOT: { tags: { has: HIDE_FROM_LISTINGS_TAG } },
      },
      select: {
        id: true, slug: true, title: true, price: true, discountedPrice: true, quantity: true, createdAt: true,
        category: { select: { slug: true } },
        productVariants: { select: { size: true, color: true, image: true, isDefault: true } },
        productImages: { take: 1, select: { url: true }, orderBy: { order: "asc" } },
      },
    });
    const cards = shopCards(rows.map(row => ({
      ...row, price: Number(row.price), discountedPrice: row.discountedPrice?.toNumber() ?? null, reviews: 0,
    })));
    const byId = new Map(cards.map(card => [card.id, card]));
    return picks.flatMap(item => byId.get(item.id) ?? []);
  },
  ["product-bundle-picks-v3"],
  { tags: ["products"], revalidate: 300 }
);

const homeCategories = [
  "serie-a", "retro", KIDS_CATEGORY_SLUG, "special-edition", "la-liga",
  "nazionali", "completi-corti", "set-training-kit", "giacche",
] as const;

// Rank lightweight candidates first, then fetch images and prices only for
// the cards we actually display. Never serialize order data to the browser.
export const getHomepageCollections = unstable_cache(async (spanish = true) => {
  const [demand, candidates] = await Promise.all([
    getDemand(),
    prisma.product.findMany({
      where: { isActive: true, quantity: { gt: 0 }, NOT: { tags: { has: HIDE_FROM_LISTINGS_TAG } } },
      select: {
        id: true, slug: true, title: true, quantity: true, createdAt: true,
        category: { select: { slug: true } },
      },
      orderBy: { slug: "asc" },
    }),
  ]);

  const adults = candidates.filter(item => !isKidsProduct(item));
  const names = menuClubs(adults.flatMap(item => getClub(item.title) ?? []), demand);
  if (spanish) {
    if (candidates.some(p => getFilterTeam(p.title, p.slug) === SPAIN_TEAM)) names.push(SPAIN_TEAM);
    names.sort((a, b) => spainPriority(a) - spainPriority(b));
  }
  const clubs = names.slice(0, spanish ? 8 : 10).map(name => ({
    name,
    href: name === SPAIN_TEAM ? `/categories/${SPAIN_COLLECTION}` : `/squadre/${getClubSlug(name)}`,
    logo: getTeamIcon(name)!,
  }));

  const groups = new Map<string, typeof candidates>();
  for (const item of candidates) {
    for (const slug of shopCollections(item.title, item.slug, item.category?.slug)) {
      if (!groups.has(slug)) groups.set(slug, []);
      groups.get(slug)!.push(item);
    }
  }
  // Reserve each design only once across the visible shelves.
  const seen = new Set<string>();
  const now = Date.now();
  const order = spanish ? SPANISH_COLLECTION_ORDER : homeCategories;
  const sections = (["popular", SEASON_COLLECTION, ...order] as const).map(slug => {
    const group = slug === "popular" ? adults : groups.get(slug) ?? [];
    const available = group.filter(p => !seen.has(designKey(p)));
    const ranked = spanish ? rankCollection(available, demand, now, true)
      : byDemand(pinPriority(available, CATEGORY_PRIORITY_SLUGS[slug]), demand);
    const ids: string[] = [];
    const featuredTeams = new Set<string>();
    for (const item of ranked) {
      const key = designKey(item);
      if (seen.has(key)) continue;
      if (spanish && (slug === SEASON_COLLECTION || slug === "nazionali")) {
        const team = getFilterTeam(item.title, item.slug);
        if (team && featuredTeams.has(team)) continue;
        if (team) featuredTeams.add(team);
      }
      seen.add(key);
      ids.push(item.id);
      if (ids.length === 6) break;
    }
    return { slug, ids };
  }).filter(section => section.ids.length);

  const products = await prisma.product.findMany({
    where: { id: { in: sections.flatMap(section => section.ids) }, isActive: true, quantity: { gt: 0 },
      NOT: { tags: { has: HIDE_FROM_LISTINGS_TAG } } },
    select: {
      id: true, title: true, slug: true, price: true, discountedPrice: true, quantity: true,
      productVariants: { select: { image: true, color: true, size: true, isDefault: true } },
      productImages: { take: 1, select: { url: true }, orderBy: { order: "asc" } },
      _count: { select: { reviews: { where: { isApproved: true } } } },
    },
  });
  const cards = new Map(products.map(product => [product.id, productCard({
    ...product,
    reviews: product._count.reviews,
    price: Number(product.price),
    discountedPrice: product.discountedPrice?.toNumber() ?? null,
  })]));
  const collections = sections.map(({ slug, ids }) => ({
    slug, products: ids.flatMap(id => cards.get(id) ?? []),
  })).filter(section => section.products.length);
  return { clubs, collections };
}, ["homepage-doscamis-v4"], { tags: ["products", "categories"], revalidate: 300 });
