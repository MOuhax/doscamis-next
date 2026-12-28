import { unstable_cache } from "next/cache";
import type { MenuTeams } from "@/components/Header/types";
import { prisma } from "@/lib/prismaDB";
import { menuClubs } from "@/lib/merchandising";
import { HIDE_FROM_LISTINGS_TAG } from "@/lib/listingVisibility";
import { getClubSlug } from "@/utils/clubs";
import { getFilterTeam, isNationalTeam } from "@/utils/filterTeams";
import { isKidsProduct } from "@/utils/kids";
import { getDemand } from "./sales";

const readMenuTeams = unstable_cache(async (): Promise<MenuTeams> => {
  const [demand, products] = await Promise.all([
    getDemand(),
    prisma.product.findMany({
      where: { isActive: true, quantity: { gt: 0 }, NOT: { tags: { has: HIDE_FROM_LISTINGS_TAG } } },
      select: { title: true, slug: true, category: { select: { slug: true } } },
    }),
  ]);
  const adults = new Set<string>();
  const kids = new Set<string>();
  for (const product of products) {
    const name = getFilterTeam(product.title, product.slug);
    if (!name) continue;
    (isKidsProduct(product) ? kids : adults).add(name);
  }
  const kidsOnly = [...kids].filter(name => !adults.has(name));
  const clubs = menuClubs([...adults].filter(name => getClubSlug(name)), demand);
  return {
    clubs: [...clubs, ...kidsOnly.filter(name => getClubSlug(name))],
    countries: [...adults, ...kidsOnly].filter(isNationalTeam),
    kidsOnly,
  };
}, ["menu-teams-v1"], { revalidate: 900, tags: ["products", "categories"] });

export async function getMenuTeams(): Promise<MenuTeams> {
  try {
    return await readMenuTeams();
  } catch {
    // The 27 December sales review is a fallback only. Never cache a failed read.
    console.warn("Team navigation unavailable, using the reviewed shortcuts.");
    return {
      clubs: ["Juventus", "Roma", "Milan", "Inter", "Napoli", "Como", "Barcelona", "Real Madrid"],
      countries: ["Italia", "Brasile", "Spagna"],
      kidsOnly: [],
    };
  }
}
