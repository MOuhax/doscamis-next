import { getClub } from "./clubs";
import { isKidsProduct } from "./kids";
import { getShirtSeason } from "./season";
import { SPAIN_TEAMS, spainPriority } from "./shopCollections";

type Hit = {
  title: string;
  kids?: boolean;
  season?: number;
  quantity?: number;
  _highlightResult?: { title?: { matchLevel: string } };
};

const KIDS_QUERY = /\b(ni[ñn][oa]s?|infantil(?:es)?|juvenil(?:es)?|peques?|bambin\w*|bimb\w*|ragazz\w*|kids?|youth|junior|child(?:ren)?|boys?|girls?)\b/i;

// Keep the article in "La Roja" and "La Liga" from being removed as a stop word.
export function searchQuery(query: string, spanish = true) {
  const normalized = query.trim()
    .replace(/\bla\s+roja\b/gi, "España")
    .replace(/\bla\s+liga\b/gi, "LaLiga")
    .replace(/\bvalencia\s+cf\b/gi, "Valencia")
    .replace(/\bmerengues?\b/gi, "Real Madrid")
    .replace(/\b(?:blaugranas?|cul[eé]s?)\b/gi, "Barcelona")
    .replace(/\bcolchoneros?\b/gi, "Atlético Madrid")
    .replace(/\batleti\b/gi, "Atlético Madrid");
  if (!spanish || !/\bselecci[oó]n\b/i.test(normalized)) return normalized;
  // A named country must always take precedence over the local shorthand.
  const otherWords = normalized.toLowerCase().split(/\s+/).filter(word =>
    !GENERIC_WORDS.has(word) && !/^\d+(?:[-/]\d+)?$/.test(word));
  return otherWords.length ? normalized : normalized.replace(/\bselecci[oó]n\b/i, "España");
}

// Junior shirts are filed under kids, so they don't carry the adult league tag.
export function searchRequest(query: string, spanish = true) {
  const term = searchQuery(query, spanish);
  const leagueKids = /\blaliga\b/i.test(term) && KIDS_QUERY.test(term);
  return {
    term: leagueKids ? term.replace(/\blaliga\b/i, "").trim() : term,
    leagueKids,
  };
}

function kitOrder(title: string) {
  if (/\b(home|casa|primera equipación)\b/i.test(title)) return 0;
  if (/\b(away|segunda equipación)\b/i.test(title)) return 1;
  if (/\b(third|tercera equipación)\b/i.test(title)) return 2;
  return 3;
}

// Prefer the current plain kit when shoppers search for a team.
export function rankHits<T extends Hit>(query: string, hits: T[], spanish = true): T[] {
  const { term, leagueKids } = searchRequest(query, spanish);
  const club = /\bathletic(?: club)?\b/i.test(term) ? "Athletic Bilbao" : getClub(term);
  const wantsKids = KIDS_QUERY.test(query);
  const candidates = leagueKids ? hits.filter(hit =>
    hit.kids && SPAIN_TEAMS.includes(getClub(hit.title) ?? "")) : hits;
  const scored = candidates.map((hit) => ({
    hit,
    // Each entry breaks the ties of the one before; lower comes first
    keys: [
      club && getClub(hit.title) !== club ? 1 : 0,
      (hit.kids ?? isKidsProduct({ title: hit.title })) === wantsKids ? 0 : 1,
      hit.quantity === 0 ? 1 : 0,
      hit._highlightResult?.title?.matchLevel === "none" ? 1 : 0,
      -(hit.season ?? getShirtSeason(hit.title)),
      leagueKids ? spainPriority(getClub(hit.title) ?? "") : 0,
      /\b(portero|goalkeeper|manga larga|long sleeves?|entrenamiento|training)\b/i.test(hit.title) ? 1 : 0,
      // The plain kit has the shortest name; editions, sleeves and players add words
      hit.title.split(/\s+/).length,
      kitOrder(hit.title),
    ],
  }));
  return scored
    .sort((a, b) => {
      const at = a.keys.findIndex((key, i) => key !== b.keys[i]);
      return at === -1 ? 0 : a.keys[at] - b.keys[at];
    })
    .map(({ hit }) => hit);
}

// Words that describe any shirt. On their own they say nothing about the team a shopper wants.
const GENERIC_WORDS = new Set((
  "camiseta camisetas equipación equipacion equipaciones fútbol futbol niño niña niños niñas nino nina ninos ninas infantil infantiles juvenil " +
  "portero local visitante primera segunda tercera cuarta manga larga entrenamiento temporada selección seleccion de para un una el los las " +
  "maglia maglie maglietta magliette divisa divise completo completi completino completini kit kits jersey jerseys shirt shirts " +
  "calcio football soccer home away third fourth casa trasferta prima seconda terza quarta " +
  "bambino bambini bambina bimbo bimbi ragazzo ragazzi kid kids youth junior uomo donna men women adulto " +
  "portiere goalkeeper gk retro vintage storica allenamento training manica maniche lunga lunghe long sleeve sleeves " +
  "taglia size xs s m l xl xxl nuova nuove new di del della dello dei da per con il la le i a e the of for"
).split(" "));

/**
 * Reads Algolia's queryAfterRemoval, where the words it dropped to find something sit in <em> tags.
 * "acr <em>mssaina</em>" still names a team; "maglia <em>gambia</em>" would match every shirt we sell.
 */
export function readRemovedWords(queryAfterRemoval?: string) {
  if (!queryAfterRemoval?.includes("<em>")) return { kept: null, unrelated: false };
  const kept = queryAfterRemoval.replace(/<em>.*?<\/em>/g, " ").replace(/\s+/g, " ").trim();
  const words = kept.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return { kept, unrelated: words.every((word) => GENERIC_WORDS.has(word) || /^\d+$/.test(word)) };
}
