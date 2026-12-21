import { readCatalogue } from "@/lib/readCatalogue";
import { cache } from "react";
import { prisma } from "@/lib/prismaDB";
import { getClub, getClubSlug } from "@/utils/clubs";
import { getTeamDisplayName } from "@/lib/teamSeo";

export type Team = {
  club: string;
  name: string;
  slug: string;
  productIds: string[];
};

// Teams with at least one active product, most kits first. Products carry no team field,
// so the club comes from the title, the same way the shop's club shortcuts work.
export const getTeams = cache(async (): Promise<Team[]> => {
  const products = await readCatalogue(() => prisma.product.findMany({
    where: { isActive: true },
    select: { id: true, title: true },
  }));

  const teams = new Map<string, Team>();
  for (const product of products) {
    const club = getClub(product.title);
    const slug = club && getClubSlug(club);
    if (!club || !slug) continue;
    const team = teams.get(club) ?? { club, name: getTeamDisplayName(club), slug, productIds: [] };
    team.productIds.push(product.id);
    teams.set(club, team);
  }

  return Array.from(teams.values()).sort((a, b) => b.productIds.length - a.productIds.length);
});
