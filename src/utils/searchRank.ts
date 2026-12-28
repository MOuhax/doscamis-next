import { getClub } from "./clubs";
import { isKidsProduct } from "./kids";
import { getShirtSeason } from "./season";

type Hit = {
  title: string;
  _highlightResult?: { title?: { matchLevel: string } };
};

const KIDS_QUERY = /\b(bambin|bimb|ragazz|kid|youth|junior)/i;

// Orders search hits the way shoppers mean them. "milan" should open with the Milan Home of
// this season, not a long sleeve special, an old kit, a kids set or an Inter Milan shirt.
export function rankHits<T extends Hit>(query: string, hits: T[]): T[] {
  const club = getClub(query);
  const wantsKids = KIDS_QUERY.test(query);
  const scored = hits.map((hit) => ({
    hit,
    // Each entry breaks the ties of the one before; lower comes first
    keys: [
      club && getClub(hit.title) !== club ? 1 : 0,
      hit._highlightResult?.title?.matchLevel === "none" ? 1 : 0,
      isKidsProduct({ title: hit.title }) === wantsKids ? 0 : 1,
      -getShirtSeason(hit.title),
      // The plain kit has the shortest name; editions, sleeves and players add words
      hit.title.split(/\s+/).length,
      /\b(home|casa)\b/i.test(hit.title) ? 0 : 1,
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
