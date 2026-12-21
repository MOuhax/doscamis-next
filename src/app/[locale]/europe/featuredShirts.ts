import { unstable_cache } from "next/cache";
import { HIDE_FROM_LISTINGS_TAG } from "@/lib/listingVisibility";
import { prisma } from "@/lib/prismaDB";
import { productCard } from "@/lib/productCard";
import { readCatalogue } from "@/lib/readCatalogue";

// One shirt per club, in display order. The last two clubs cover stock gaps.
const clubPicks = [
  [
    "real-madrid-25-26-home",
    "17-18-real-madrid-home",
    "2026-27-real-madrid-special-edition",
  ],
  [
    "barcellona-home-14-15",
    "barcellona-25-26-home",
    "maglia-barcellona-modernist-2025-26",
  ],
  ["arsenal-maglia-home-2026-27", "25-26-arsenal-home"],
  ["inter-milan-home-26-27", "inter-milan-home-1999-00"],
  ["25-26-bayern-munich-third", "bayern-monaco-home-2024-25-2"],
  ["liverpool-maglia-home-2026-27", "25-26-liverpool-home"],
  ["psg-home-2025-26", "psg-17-18-home"],
  [
    "juventus-maglia-home-2026-27",
    "19-20-juventus-home",
    "juventus-away-26-27",
  ],
  ["ac-milan-maglia-home-2026-27", "ac-milan-away-26-27"],
  ["manchester-united-maglia-home-2026-27", "25-26-manchester-utd-home"],
];

export const getFeaturedShirts = unstable_cache(
  async () => {
    const rows = await readCatalogue(() =>
      prisma.product.findMany({
        where: {
          slug: { in: clubPicks.flat() },
          isActive: true,
          quantity: { gt: 0 },
          NOT: { tags: { has: HIDE_FROM_LISTINGS_TAG } },
        },
        select: {
          id: true,
          slug: true,
          title: true,
          price: true,
          discountedPrice: true,
          quantity: true,
          productImages: {
            take: 2,
            orderBy: { order: "asc" },
            select: { url: true },
          },
          productVariants: {
            select: { image: true, color: true, size: true, isDefault: true },
          },
          _count: { select: { reviews: { where: { isApproved: true } } } },
        },
      }),
    );
    const cards = new Map(
      rows.map(({ _count, ...row }) => [
        row.slug,
        productCard({
          ...row,
          price: row.price.toNumber(),
          discountedPrice: row.discountedPrice?.toNumber(),
          reviews: _count.reviews,
        }),
      ]),
    );
    return clubPicks
      .flatMap((slugs) => {
        const shirt = slugs
          .map((slug) => cards.get(slug))
          .find((card) => card && card.image !== "/images/no-image.svg");
        return shirt ? [shirt] : [];
      })
      .slice(0, 8);
  },
  ["europe-club-shirts", ...clubPicks.flat()],
  { revalidate: 60, tags: ["products"] },
);
