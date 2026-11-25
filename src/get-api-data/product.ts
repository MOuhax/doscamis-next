import { prisma } from "@/lib/prismaDB";
import { Prisma } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { sortBySeason } from "@/utils/season";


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


export const getRelatedProducts = unstable_cache(
  async (category: string, tags: string[] | undefined, currentProductId: string,productTitle:string) => {
    const products = await prisma.product.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        shortDescription: true,
        price: true,
        discountedPrice: true,
        quantity: true,
        updatedAt: true,
        tags: true,
        category:{
          select: {
            title: true
          }
        },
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
      where: {
        isActive: true,
        id: {
          not: currentProductId, // Exclude the current product
        },
        OR: [
          {
            category:{
              title: {
                contains: category,
                mode: 'insensitive',
              },
            }
          },
          {
            tags: {
              hasSome: tags,
            }
          },
          {
            title: {
              contains: productTitle,
              mode: 'insensitive',
            }
          }
        ]
      },

      // Note: Products were migrated with inverted timestamps, so use "asc" to show new season products first
      orderBy: {
        updatedAt: 'asc',
      },
      take: 8, // or however many related items you want
    });

    return products.map(({ _count, ...item }) => ({
      ...item,
      reviews: _count.reviews,
      price: item.price.toNumber(),
      discountedPrice: item?.discountedPrice
        ? item.discountedPrice.toNumber()
        : null,
    }));
  },
  ['related-products'],
  { tags: ['products'] }
);

// Static priority slugs per collection - update via: npx tsx scripts/sync-best-sellers.ts
// Last synced: 2026-09-17 from WooCommerce (25/26 season data)
// Products matching these slugs appear first in order, then others by date
const COLLECTION_PRIORITY_SLUGS: Record<string, string[]> = {
  "SERIE A": [
    // Priority based on 25/26 best-selling teams, mapped to 26/27 products
    "juventus-away-26-27", // Juventus - top seller team
    "ac-milan-away-26-27", // AC Milan - 2nd best team
    "ac-milan-x-slam-jam-26-27", // AC Milan special
    "inter-milan-home-26-27", // Inter - 3rd best team
    "inter-away-26-27", // Inter away
    "como-home-jersey-2025-2026", // Como - 4th best team
    "como-home-court-26-27", // Como court edition
    "napoli-home-26-27", // Napoli - 6th best team
    "napoli-away-26-27", // Napoli away
    "napoli-third-away-26-27", // Napoli third
  ],
  "PREMIER LEAGUE": [
    "25-26-liverpool-home", // 1. 25/26 Liverpool Home - 332 sales
    "25-26-arsenal-home", // 2. 25/26 Arsenal Home - 215 sales
    "manchester-united-2007-08-black-kit", // 3. Manchester United 2007/08 Black kit - 192 sales
    "manchester-utd-cl-final-07-08-home", // 4. Manchester Utd CL Final 07/08 Home - 184 sales
    "25-26-arsenal-third", // 5. 25/26 Arsenal Third - 171 sales
    "25-26-chelsea-home", // 6. 25/26 Chelsea Home - 126 sales
    "25-26-manchester-city-home", // 7. 25/26 Manchester City Home - 111 sales
    "liverpool-25-26-home-long-sleeve", // 8. Liverpool 25/26 Home Long Sleeve - 89 sales
    "25-26-manchester-utd-home", // 9. 25/26 Manchester Utd Home - 67 sales
    "25-26-newcastle-home-2", // 10. 25/26 Newcastle Home - 66 sales
  ],
  "MAGLIE LA LIGA": [
    // Priority based on WooCommerce best sellers (Real Madrid & Barcelona top)
    "real-madrid-202526-black-and-yellow-special-edition", // Real Madrid - top seller
    "real-madrid-202526-purple-special-edition", // Real Madrid special
    "real-madrid-202526-olaf", // Real Madrid collab
    "barcelona-202526-modernist-jersey", // Barcelona - 2nd best seller
    "barcelona-202526-black-special-edition", // Barcelona special
    "barcelona-2025-26-x-kobe-bryant-pre-match-away", // Barcelona x Kobe
    "mens-barcelona-202526-academy-pro-third", // Barcelona third
    "mens-barcelona-202526-powder-blue-jersey", // Barcelona powder blue
    "sevilla-fc-202526-third-jersey", // Sevilla
    "mens-sevilla-fc-202526-black-travel", // Sevilla travel
  ],
  "RETRO": [
    // Priority based on WooCommerce best sellers, mapped to actual DB slugs
    "19-20-juventus-home", // Juventus retro - top seller
    "barcellona-14-15-home", // Barcellona 14/15 - 135 sales
    "real-madrid-home-1998-00", // Real Madrid retro
    "argentina-home-2021", // Argentina - popular national
    "italy-home-1990", // Italia 1990 - classic
    "inter-97-98-away", // Inter retro
    "juventus-1999-00-home", // Juventus 99/00
    "argentina-1986-home", // Argentina 1986 - iconic
    "palmeiras-home-1994", // Palmeiras classic
    "brasile-22-23", // Brasile retro
  ],
  "NAZIONALI": [
    "italia-24-25", // 1. Italia 24/25 - 266 sales
    "argentina-24-25", // 2. Argentina 24/25 - 193 sales
    "italia-away-25-26", // 3. Italia Away 25/26 - 163 sales
    "italia-125-anniversario", // 4. Italia 125 Anniversario - 108 sales
    "portogallo-24-25", // 5. Portogallo 24/25 - 94 sales
    "brasile-24-25-2", // 6. Brasile 24/25 - 92 sales
    "italia-home-2026", // 7. Italia Home 2026 - 90 sales
    "italia-24-25-2", // 8. Italia 24/25 - 83 sales
    "giappone-24-25", // 9. Giappone 24/25 - 77 sales
    "portogallo-24-25-2", // 10. Portogallo 24/25 - 74 sales
  ],
  "COMPLETI BAMBINO": [
    "25-26-kit-bambini-inter", // 1. 25/26 Kit Bambini Inter - 119 sales
    "kit-bambino-milan-home-2025-26", // 2. Kit Bambino milan Home 2025/26 - 80 sales
    "25-26-kit-bambino-barcelona-home", // 3. 25/26 Kit Bambino Barcelona Home - 79 sales
    "kit-bambino-juventus-2024-25-2", // 4. KIT BAMBINO JUVENTUS 2024/25 - 70 sales
    "kit-bambini-25-26-roma-home", // 5. Kit bambini 25/26 Roma Home - 63 sales
    "kit-bambino-juventus-2024-25", // 6. KIT BAMBINO JUVENTUS 2024/25 - 45 sales
    "kit-bambino-italia-trasferta-2024-25", // 7. KIT BAMBINO ITALIA TRASFERTA 2024/25 - 32 sales
    "2025-kit-bambino-brasile-home", // 8. 2025 Kit Bambino Brasile Home - 31 sales
    "25-26-kit-bambino-psg-home", // 9. 25/26 Kit Bambino PSG Home - 29 sales
    "25-26-kit-bambino-real-madrid-third-way", // 10. 25/26 Kit Bambino Real Madrid Third Way - 28 sales
  ],
  "COMPLETI UOMO": [
    "training-short-real-madrid-3", // 1. Training Short Real Madrid - 56 sales
    "training-short-psg-2", // 2. Training Short PSG - 22 sales
    "training-short-juventus-2", // 3. Training Short Juventus - 19 sales
    "training-short-juventus", // 4. Training Short Juventus - 13 sales
    "training-short-bayern-2", // 5. Training Short Bayern - 9 sales
    "training-short-ol", // 6. Training Short OL - 8 sales
    "training-short-real-madrid-2", // 7. Training Short Real Madrid - 7 sales
    "training-short-manchester-united-3", // 8. Training Short Manchester United - 6 sales
    "training-short-ajax", // 9. Training Short Ajax - 4 sales
    "training-short-psg", // 10. Training Short PSG - 4 sales
  ],
  "SET TRAINING KIT": [
    "italia-training-kit", // 1. Italia Training Kit - 71 sales
    "barcellona-training-kit-24-25", // 2. Barcellona Training Kit 24/25 - 59 sales
    "inter-training-kit", // 3. Inter Training Kit - 32 sales
    "arsenal-training-kit-2", // 4. Arsenal Training Kit - 24 sales
    "juventus-training-kit", // 5. Juventus Training Kit - 23 sales
    "arsenal-training-kit-5", // 6. Arsenal Training Kit - 22 sales
    "real-madrid-training-kit", // 7. Real Madrid Training Kit - 20 sales
    "arsenal-training-kit", // 8. Arsenal Training Kit - 18 sales
    "psg-training-kit", // 9. PSG Training Kit - 18 sales
    "brasile-training-kit-4", // 10. Brasile Training Kit - 14 sales
  ],
  "SPECIAL EDITION": [
    "barcelona-special-edition-2", // 1. Barcelona Special Edition - 244 sales
    "italia-x-versace", // 2. Italia X Versace - 206 sales
    "barcelona-x-travis-scott-cactus-jack", // 3. Barcelona X Travis Scott "Cactus Jack" - 202 sales
    "inter-special-edition", // 4. Inter Special Edition - 124 sales
    "inter-special-edition-25-26", // 5. Inter Special Edition 25/26 - 90 sales
    "adidas-x-oasis-tour-jacquard", // 6. Adidas x Oasis Tour Jacquard - 86 sales
    "real-madrid-special-edition", // 7. Real Madrid Special Edition - 73 sales
    "25-26-manchester-city-special-edition", // 8. 25/26 Manchester City Special Edition - 31 sales
    "napoli-special-edition", // 9. Napoli Special Edition - 21 sales
    "barcelona-special-edition", // 10. Barcelona special edition - 14 sales
  ],
  // New category (Nov 2026), no sales yet: one per team and colour so the row isn't all windbreakers
  "GIACCHE": [
    "brasile-giacca-antivento-nera",
    "marocco-giacca-antivento-training-beige-2026-27",
    "algeria-giacca-antivento-training-nera-2026-27",
    "brasile-giacca-imbottita-full-zip",
    "marocco-giacca-antivento-training-rosa-2026-27",
    "brasile-giacca-antivento-bianca",
  ],
};

const homepageCollectionDefinitions = [
  { title: "SERIE A", category: "SERIE A" },
  { title: "RETRO", category: "RETRO" },
  { title: "MAGLIE LA LIGA", category: "LA LIGA" },
  { title: "COMPLETI UOMO", category: "COMPLETI CORTI" },
  { title: "SET TRAINING KIT", category: "SET TRAINING KIT" },
  { title: "SPECIAL EDITION", category: "SPECIAL EDITION" },
  { title: "COMPLETI BAMBINO", category: "COMPLETINI BAMBINO" },
  { title: "NAZIONALI", category: "NAZIONALI" },
  { title: "GIACCHE", category: "GIACCHE" },
] as const;

// Curated homepage rows. Each query is capped so the homepage never serializes
// the full product catalog.
// Collections use static priority slugs for ordering (no external API calls).
export const getHomepageCollections = unstable_cache(
  async () => {
    const collections = await Promise.all(
      homepageCollectionDefinitions.map(async (definition) => {
        const prioritySlugs = COLLECTION_PRIORITY_SLUGS[definition.title] ?? [];
        const priorityMap = new Map(prioritySlugs.map((slug, index) => [slug, index]));

        // Rank the whole category on titles only, then load full rows for the 6 shown.
        // Newest season first (26/27 before 25/26), best sellers first within a season.
        const candidates = await prisma.product.findMany({
          where: {
            isActive: true,
            category: {
              title: {
                equals: definition.category,
                mode: "insensitive",
              },
            },
          },
          orderBy: { updatedAt: "asc" },
          select: { id: true, slug: true, title: true },
        });
        const byPriority = [...candidates].sort(
          (a, b) => (priorityMap.get(a.slug) ?? 999) - (priorityMap.get(b.slug) ?? 999)
        );
        // Retro and Giacche are curated rows, so keep them in priority order
        const ranked = definition.title === "RETRO" || definition.title === "GIACCHE" ? byPriority : sortBySeason(byPriority);
        const shownIds = ranked.slice(0, 6).map((product) => product.id);

        const rows = await prisma.product.findMany({
          where: { id: { in: shownIds } },
          select: {
            id: true,
            title: true,
            shortDescription: true,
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
                  where: { isApproved: true },
                },
              },
            },
          },
        });

        const products = shownIds
          .map((id) => rows.find((row) => row.id === id))
          .filter((row): row is (typeof rows)[number] => Boolean(row));

        return {
          title: definition.title,
          // Use the category slug stored in the database so homepage links
          // always resolve to the real category page.
          slug:
            products[0]?.category?.slug ??
            definition.category.toLowerCase().replace(/\s+/g, "-"),
          products: products.map(({ _count, ...product }) => ({
            ...product,
            reviews: _count.reviews,
            price: product.price.toNumber(),
            discountedPrice: product.discountedPrice
              ? product.discountedPrice.toNumber()
              : null,
          })),
        };
      })
    );

    return collections.filter((collection) => collection.products.length > 0);
  },
  ["homepage-collections-v6"],
  { tags: ["products", "categories"] }
);
