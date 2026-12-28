import { getFilterTeam, isNationalTeam } from "./filterTeams";
import { KIDS_CATEGORY_SLUG } from "./kids";
import { isSeasonShirt, SEASON_COLLECTION } from "./seasonCollection";

// An Italy shirt may also live in Retro or the World Cup collection. Give the
// category routes and shop shortcuts the same membership without moving stock.
export function shopCollections(title: string, slug: string, category?: string | null, team = getFilterTeam(title, slug)) {
  if (category === KIDS_CATEGORY_SLUG) return [category];
  const result = new Set<string>();
  // Some club shirts were originally imported under Nazionali, e.g. Palestino.
  if (category && category !== SEASON_COLLECTION && category !== "nazionali") result.add(category);
  if (isSeasonShirt(title, category)) result.add(SEASON_COLLECTION);
  if (team ? isNationalTeam(team) : category === "nazionali") result.add("nazionali");
  if (team === "Italia") result.add("italia");
  return [...result];
}
