import woo from "../get-api-data/wooSales.json";
import { getFilterTeam } from "../utils/filterTeams";
import { getPairKey, isKidsProduct } from "../utils/kids";
import { getKitType } from "../utils/productFacets";
import { getCurrentSeason, getShirtSeason } from "../utils/season";
import { isSeasonShirt } from "../utils/seasonCollection";
import { shopCollections, SPAIN_COLLECTION, SPAIN_TEAMS, SPAIN_TEAM } from "../utils/shopCollections";

// Server-side only. Historical units from WooCommerce processing/completed orders
// over €1. Keys are team, team/kit and exact product slug. No customer records.
type Counts = Readonly<Record<string, number>>;
const history: Record<"teams" | "kids" | "kits" | "products", Counts> = woo;
export type Sale = { title: string; slug: string | null; units: number; recent: number };
type Candidate = {
  slug: string;
  title: string;
  quantity: number;
  createdAt: Date;
  category?: { slug: string } | null;
};

export function buildDemand(sales: Sale[]) {
  const teams = new Map<string, number>();
  const products = new Map<string, number>();
  const teamUnits = new Map<string, number>();
  for (const { title, slug, units, recent } of sales) {
    const team = getFilterTeam(title, slug ?? undefined);
    // Last 28 days count twice within the 90-day window.
    if (team) {
      teams.set(team, (teams.get(team) ?? 0) + units + recent);
      teamUnits.set(team, (teamUnits.get(team) ?? 0) + units);
    }
    if (slug) products.set(slug, (products.get(slug) ?? 0) + units + recent);
  }
  return { teams, products, teamUnits };
}
type Demand = ReturnType<typeof buildDemand>;

function teamScore(team: string, demand: Demand, kids = false) {
  const historical = kids ? history.kids[team] : history.teams[team];
  return Math.log1p(historical ?? 0) + Math.log1p(demand.teams.get(team) ?? 0);
}

export function popularTeams(names: string[], demand: Demand) {
  return [...new Set(names)].sort((a, b) => teamScore(b, demand) - teamScore(a, demand));
}

// Five crest shortcuts follow paid units over 90 days. Use historical units
// to resolve ties, then fill the extended list with proven long-term sellers.
export function menuClubs(names: string[], demand: Demand) {
  const all = [...new Set(names)];
  const leaders = all.sort((a, b) =>
    (demand.teamUnits.get(b) ?? 0) - (demand.teamUnits.get(a) ?? 0) ||
    (history.teams[b] ?? 0) - (history.teams[a] ?? 0) ||
    a.localeCompare(b, "it")
  ).slice(0, 5);
  return [...leaders, ...popularTeams(all.filter(team => !leaders.includes(team)), demand)];
}

export function designKey(item: Pick<Candidate, "title" | "slug" | "category">) {
  return (isKidsProduct(item) ? "kids:" : "adult:") + (getPairKey(item.title) ?? item.slug);
}

const alternate = /\b(crop|corte corto|manga larga|portero|entrenamiento|calentamiento|long sleeves?|manic(?:a|he) lung(?:a|he)|portiere|goalkeeper|gk|training|allenamento|pre.match)\b/i;

// Home, Away, Third, Fourth, then special editions and everything else.
function kitOrder(title: string) {
  if (/\b(fourth|quarta|cuarta equipación)\b/i.test(title)) return 3;
  const index = ["home", "away", "third"].indexOf(getKitType(title) ?? "");
  return index < 0 ? 4 : index;
}

export function byDemand<T extends Candidate>(items: T[], demand: Demand, season = getCurrentSeason()) {
  const retroOnly = items.every(item => item.category?.slug === "retro");
  const ranked = items.map(item => {
    const team = getFilterTeam(item.title, item.slug);
    const kit = getKitType(item.title);
    const retro = item.category?.slug === "retro";
    const current = !retro && getShirtSeason(item.title) === season;
    const recent = demand.products.get(item.slug) ?? 0;
    const historical = history.products[item.slug] ?? 0;
    // Exact product sales carry the most weight. For fresh kits transfer a
    // smaller signal from earlier seasons of the same club and shirt type.
    const score = 5 * Math.log1p(recent)
      + (retroOnly ? 2 : 0.45) * Math.log1p(historical)
      + (team ? teamScore(team, demand, isKidsProduct(item)) : 0)
      + (current ? 4 + 0.3 * Math.log1p(history.kits[team + "/" + kit] ?? 0) : 0)
      - (alternate.test(item.title) ? 4 : 0);
    return { item, score, team, kitOrder: current ? kitOrder(item.title) : 0, sold: recent > 0 || historical > 0 };
  }).sort((a, b) =>
    Number(b.item.quantity > 0) - Number(a.item.quantity > 0) ||
    // Without sales to separate them, a club's current kits read Home to Third
    // instead of following the importer's insertion order.
    b.score - a.score || a.kitOrder - b.kitOrder || b.item.createdAt.getTime() - a.item.createdAt.getTime()
  );

  // Give shoppers a choice of clubs in the first six slots. Never promote
  // out-of-stock or unproven teams just to fill the row.
  const seen = new Set<string>();
  const first: T[] = [];
  const rest: T[] = [];
  for (const { item, team, sold } of ranked) {
    const proven = sold || (team && (demand.teams.has(team) || history.teams[team] >= 100));
    if (first.length < 6 && item.quantity > 0 && proven && (!team || !seen.has(team))) {
      first.push(item);
      if (team) seen.add(team);
    } else rest.push(item);
  }
  return first.concat(rest);
}

// A newly imported shirt qualifies through team sales even before its first sale.
// Keep one per team. Omit the row when the catalogue has no recent arrivals.
export function newReleases<T extends Candidate>(items: T[], demand: Demand, now = Date.now()) {
  const newest = new Map<string, T>();
  const cutoff = now - 45 * 86_400_000;
  // A batch often imports Home, Away and Third seconds apart. Within the
  // same day use purchase history, not the importer’s insertion order.
  const day = (item: T) => Math.floor(item.createdAt.getTime() / 86_400_000);
  const arrivals = items.filter(item => item.createdAt.getTime() >= cutoff && item.createdAt.getTime() <= now);
  for (const item of byDemand(arrivals, demand, getCurrentSeason(new Date(now)))) {
    if (item.quantity < 1 || isKidsProduct(item) ||
        !isSeasonShirt(item.title, item.category?.slug) || alternate.test(item.title)) continue;
    const team = getFilterTeam(item.title, item.slug);
    if (!team || ((history.teams[team] ?? 0) < 200 && (demand.teamUnits.get(team) ?? 0) < 3)) continue;
    const existing = newest.get(team);
    if (!existing || day(item) > day(existing)) newest.set(team, item);
  }
  // Prefer this fortnight's imports, then rank clubs within each group by sales.
  const group = (item: T) => Math.floor((now - item.createdAt.getTime()) / (14 * 86_400_000));
  return popularTeams([...newest.keys()], demand)
    .map(team => newest.get(team)!)
    .sort((a, b) => group(a) - group(b));
}

// Keep the leading six sales picks. Give two eligible new shirts a place on
// the first page, and space out duplicate imports of the same design.
export function rankCollection<T extends Candidate>(items: T[], demand: Demand, now = Date.now(), spanish = false) {
  const ranked = byDemand(items, demand, getCurrentSeason(new Date(now)));
  const seen = new Set<string>();
  const unique: T[] = [];
  const duplicates: T[] = [];
  const soldOut: T[] = [];
  for (const item of ranked) {
    if (item.quantity < 1) {
      soldOut.push(item);
      continue;
    }
    const key = designKey(item);
    if (seen.has(key)) duplicates.push(item);
    else unique.push(item);
    seen.add(key);
  }
  const rest = unique.slice(6);
  const fresh = newReleases(rest, demand, now).slice(0, 2);
  const ordered = [...unique.slice(0, 6), ...fresh, ...rest.filter(item => !fresh.includes(item))];
  const featured = spanish ? spanishPicks(ordered, getCurrentSeason(new Date(now))) : new Set<T>();
  return [...featured, ...ordered.filter(item => !featured.has(item)), ...duplicates, ...soldOut];
}

// Choose from the actual in-stock designs. Prefer the latest plain home shirt
// per team, then away and third kits. Sales still break ties and order the rest.
function spanishPicks<T extends Candidate>(items: T[], season: number) {
  const choices = new Map<string, { item: T; year: number; kit: number }[]>();
  for (const item of items) {
    const team = getFilterTeam(item.title, item.slug);
    if (!team || !SPAIN_TEAMS.includes(team) || alternate.test(item.title)) continue;
    const kit = kitOrder(item.title);
    const year = getShirtSeason(item.title);
    if (kit > 2 || !year || year > season) continue;
    const key = team === SPAIN_TEAM && isKidsProduct(item) ? "Spain kids" : team;
    if (!choices.has(key)) choices.set(key, []);
    choices.get(key)!.push({ item, year, kit });
  }
  const teams = [...SPAIN_TEAMS];
  teams.splice(teams.indexOf(SPAIN_TEAM) + 1, 0, "Spain kids");
  const groups = teams.flatMap(team => {
    const group = choices.get(team);
    if (!group) return [];
    group.sort((a, b) => b.year - a.year || a.kit - b.kit || a.item.title.length - b.item.title.length);
    return [group.filter((entry, index) => entry.year === group[0].year &&
      (index === 0 || entry.kit !== group[index - 1].kit))];
  });
  // Show the current season first, then the best available shirt from other
  // Spanish clubs. Keep space for current away kits in the first twelve.
  const first = groups.map(group => group[0]).sort((a, b) => b.year - a.year);
  const more = groups.flatMap(group => group.slice(1).filter(entry => entry.year === season))
    .sort((a, b) => a.kit - b.kit);
  return new Set([...first.slice(0, 8), ...more, ...first.slice(8)].slice(0, 12).map(entry => entry.item));
}

// A shop pill should open the same selection as its dedicated page. Use
// offsets into the existing cards instead of sending another product list.
export function shopCollectionOrder<T extends Candidate>(ranked: T[], demand: Demand, now = Date.now(), spanish = false) {
  const positions = new Map(ranked.map((item, index) => [item, index]));
  const groups = new Map<string, T[]>();
  function include(key: string, item: T) {
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }
  for (const item of ranked) {
    for (const slug of shopCollections(item.title, item.slug, item.category?.slug)) include(slug, item);
  }
  return Object.fromEntries([...groups].map(([slug, items]) => [
    slug, rankCollection(items, demand, now, spanish || slug === SPAIN_COLLECTION).map(item => positions.get(item)!),
  ]));
}

// Co-orders identify teams, not specific season designs. Pick an in-stock
// design for each team using the same paid-sales ranking as the collections.
export function bundlePicks<T extends Candidate>(
  current: Pick<Candidate, "title" | "slug" | "category">,
  candidates: T[],
  demand: Demand,
  limit = 10,
) {
  const team = getFilterTeam(current.title, current.slug);
  const kids = isKidsProduct(current);
  const excluded = new Set(["giacche", "completi-corti", "completi-lunghi", "set-training-kit", "tute"]);
  const eligible = candidates.filter(item =>
    item.slug !== current.slug && item.quantity > 0 && isKidsProduct(item) === kids &&
    !excluded.has(item.category?.slug ?? "") && !alternate.test(item.title)
  );
  const seen = new Set([designKey(current)]);
  const ranked = byDemand(eligible, demand).filter(item => {
    const key = designKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const byTeam = new Map<string, T[]>();
  for (const item of ranked) {
    const name = getFilterTeam(item.title, item.slug);
    if (!name) continue;
    if (!byTeam.has(name)) byTeam.set(name, []);
    byTeam.get(name)!.push(item);
  }

  const own = team ? byTeam.get(team) ?? [] : [];
  const pairs: Record<string, string[]> = woo.pairs;
  const others = [...new Set([...(team ? pairs[team] ?? [] : []), ...byTeam.keys()])]
    .filter(name => name !== team)
    .flatMap(name => byTeam.get(name)?.[0] ?? []);
  const picks = new Set<T>();
  if (own[0]) picks.add(own[0]);
  for (const item of others.slice(0, 2)) picks.add(item);
  // Same-team buyers mostly take another kit: only 10–17% of past pairs with a
  // modern shirt added a retro one. Demand decides, without a reserved retro slot.
  if (own[1]) picks.add(own[1]);
  for (const item of [...others, ...ranked]) {
    if (picks.size >= limit) break;
    picks.add(item);
  }
  // Past the visible row, keep spare kits of this team for shoppers who go on
  // to choose the same team twice (see arrangePicks).
  return [...new Set([...[...picks].slice(0, limit), ...own.slice(0, 4)])];
}
