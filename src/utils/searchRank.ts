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
