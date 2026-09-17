import { prisma } from "@/lib/prismaDB";
import { Prisma } from "@prisma/client";
import { unstable_cache } from "next/cache";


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
// Note: Products were migrated with inverted timestamps, so use "asc" to show new season products first
export const getNewArrivalsProduct = unstable_cache(
  async () => {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: { updatedAt: "asc" },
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

// get best selling product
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
      orderBy: {
        reviews: {
          _count: "desc",
        },
      },
      take: 6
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

const homepageCollectionDefinitions = [
  { title: "SERIE A", category: "SERIE A" },
  { title: "RETRO", category: "RETRO" },
  { title: "MAGLIE LA LIGA", category: "LA LIGA" },
  { title: "COMPLETI UOMO", category: "COMPLETI CORTI" },
  { title: "SET TRAINING KIT", category: "SET TRAINING KIT" },
  { title: "SPECIAL EDITION", category: "SPECIAL EDITION" },
  { title: "COMPLETI BAMBINO", category: "COMPLETINI BAMBINO" },
  { title: "NAZIONALI", category: "NAZIONALI" },
  { title: "PREMIER LEAGUE", category: "PREMIER LEAGUE" },
] as const;

// Curated homepage rows. Each query is capped so the homepage never serializes
// the full product catalog.
// Note: Products were migrated with inverted timestamps, so use "asc" to show new season products first
export const getHomepageCollections = unstable_cache(
  async () => {
    const collections = await Promise.all(
      homepageCollectionDefinitions.map(async (definition) => {
        const products = await prisma.product.findMany({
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
          take: 6,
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
  ["homepage-collections"],
  { tags: ["products", "categories"] }
);
