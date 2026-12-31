import { getFilterTeam, isNationalTeam } from "./filterTeams";
import { isKidsProduct, KIDS_CATEGORY_SLUG } from "./kids";
import { isSeasonShirt, SEASON_COLLECTION } from "./seasonCollection";

export const SPAIN_COLLECTION = "espana";
export const SPAIN_TEAM = "Spagna";
export const SPANISH_COLLECTION_ORDER = [
  "la-liga", SPAIN_COLLECTION, KIDS_CATEGORY_SLUG, "retro", "nazionali",
  "premier-league", "serie-a", "altri-campionati", "special-edition",
  "set-training-kit", "completi-lunghi", "completi-corti", "giacche",
] as const;
export const SPAIN_TEAMS = [
  "Real Madrid", "Barcelona", SPAIN_TEAM, "Atlético", "Real Betis",
  "Athletic Bilbao", "Siviglia", "Valencia", "Real Sociedad", "Villarreal", "Celta Vigo",
  "Espanyol", "Deportivo", "Málaga", "Osasuna", "Rayo Vallecano", "Girona", "Real Valladolid",
];

export function spainPriority(team: string) {
  const index = SPAIN_TEAMS.indexOf(team);
  return index < 0 ? SPAIN_TEAMS.length : index;
}

// One membership rule for shop filters, category pages and homepage shelves.
export function shopCollections(title: string, slug: string, category?: string | null, team = getFilterTeam(title, slug)) {
  if (isKidsProduct({ title, category: category ? { slug: category } : null })) {
    return team === SPAIN_TEAM ? [KIDS_CATEGORY_SLUG, SPAIN_COLLECTION] : [KIDS_CATEGORY_SLUG];
  }
  const result = new Set<string>();
  // Some club shirts were originally imported under Nazionali, e.g. Palestino.
  if (category && category !== SEASON_COLLECTION && category !== "nazionali") result.add(category);
  if (isSeasonShirt(title, category)) result.add(SEASON_COLLECTION);
  if (team ? isNationalTeam(team) : category === "nazionali") result.add("nazionali");
  if (team === "Italia") result.add("italia");
  if (team === SPAIN_TEAM) result.add(SPAIN_COLLECTION);
  return [...result];
}
