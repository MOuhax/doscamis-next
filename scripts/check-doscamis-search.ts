import assert from "node:assert/strict";
import algoliasearch from "algoliasearch";
import dotenv from "dotenv";
import { dosCamisIndex, type SearchLocale } from "../src/lib/searchIndexes";
import { rankHits, readRemovedWords, searchQuery, searchRequest } from "../src/utils/searchRank";
import { KIDS_CATEGORY_SLUG } from "../src/utils/kids";

// Read-only. Run in a standalone process so the guard tests never affect the app.
function checkGuards() {
  const saved = { ...process.env };
  try {
    process.env.NEXT_PUBLIC_ALGOLIA_INDEX = "other_store";
    delete process.env.NEXT_PUBLIC_ALGOLIA_INDEX_EN;
    assert.equal(dosCamisIndex("es"), null);
    assert.equal(dosCamisIndex("en"), null);
    process.env.NEXT_PUBLIC_ALGOLIA_INDEX = "doscamis_products_es";
    process.env.NEXT_PUBLIC_ALGOLIA_INDEX_EN = "doscamis_products_es";
    assert.equal(dosCamisIndex("en"), null);
    assert.equal(dosCamisIndex("es"), "doscamis_products_es");
  } finally {
    for (const key of ["NEXT_PUBLIC_ALGOLIA_INDEX", "NEXT_PUBLIC_ALGOLIA_INDEX_EN"]) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  }
  assert.equal(searchQuery("La Roja"), "España");
  assert.equal(searchQuery("La Liga"), "LaLiga");
  assert.equal(searchQuery("camiseta selección"), "camiseta España");
  assert.equal(searchQuery("selección de Francia"), "selección de Francia");
  assert.equal(searchQuery("selecciones"), "selecciones");
  assert(readRemovedWords("camiseta <em>Villarreal</em>").unrelated);
  assert(!readRemovedWords("Real Madrid <em>unknown</em>").unrelated);
  const adult = { title: "Camiseta del Real Madrid 2026/27", kids: false };
  const child = { title: "Camiseta infantil del Real Madrid 2026/27", kids: true };
  for (const term of ["niño", "niña", "infantil", "kids", "junior"]) {
    assert.equal(rankHits("Real Madrid " + term, [adult, child])[0], child);
  }
  assert.equal(rankHits("Real Madrid", [child, adult])[0], adult);
}

const cases: Record<SearchLocale, [string, RegExp][]> = {
  es: [
    ["España", /España.*Primera equipación/], ["camiseta España", /España/],
    ["La Roja", /España/], ["España portero", /portero.*España/],
    ["Real Madrid niño", /infantil.*Real Madrid/], ["Barça", /Barcelona/],
    ["Athletic Club", /Athletic Club/], ["Atleti", /Atlético de Madrid/],
    ["Sevilla", /Sevilla/], ["La Liga", /Madrid|Barcelona|Betis|Valencia|Athletic|Osasuna/],
    ["camiseta selección", /España/], ["LaLiga infantil", /infantil.*Real Madrid/],
    ["España niño", /infantil.*España/], ["Valencia CF", /Valencia.*2026\/27/],
    ["Merengues", /Real Madrid/], ["Blaugranas", /Barcelona/], ["Colchoneros", /Atlético de Madrid/],
  ],
  en: [
    ["Spain", /Spain.*Home/i], ["Spain away kit", /Spain.*Away/i],
    ["Real Madrid kids", /Real Madrid.*kids/i], ["Barcelona kids kit", /Barcelona.*kids/i],
    ["Athletic Club", /Athletic Bilbao/i], ["Atletico Madrid", /Atl[eé]tico Madrid/i],
    ["Sevilla", /Sevilla/i], ["Spain goalkeeper", /Spain.*Goalkeeper/i],
  ],
};

async function checkLive() {
  dotenv.config({ path: ".env.local" });
  const app = process.env.NEXT_PUBLIC_ALGOLIA_PROJECT_ID;
  const key = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY;
  assert(app && key);
  const client = algoliasearch(app, key);
  for (const locale of ["es", "en"] as const) {
    const indexName = dosCamisIndex(locale);
    assert(indexName);
    const { results } = await client.multipleQueries<{
      title: string; quantity: number; kids: boolean; season: number;
    }>(cases[locale].map(([input]) => {
      const { term, leagueKids } = searchRequest(input, locale === "es");
      return {
        indexName, query: term,
        params: {
          analytics: false, clickAnalytics: false, hitsPerPage: leagueKids ? 1000 : 100,
          ...(leagueKids && { filters: `categorySlug:${KIDS_CATEGORY_SLUG}` }),
          attributesToHighlight: ["title"], attributesToRetrieve: ["title", "kids", "season", "quantity"],
        },
      };
    }));
    for (const [i, [term, pattern]] of cases[locale].entries()) {
      const result = results[i];
      assert("hits" in result, term);
      assert(!readRemovedWords(result.queryAfterRemoval).unrelated, term);
      const [first] = rankHits(term, result.hits, locale === "es");
      assert(first, term);
      assert.match(first.title, pattern, term);
      if (["Spain", "España", "Sevilla"].includes(term)) {
        assert(result.hits.every(hit => hit.title.toLowerCase().includes(term.toLowerCase())), term);
      }
    }
    console.log(indexName, results.length, "queries passed");
  }
}

checkGuards();
console.log("Index isolation and ranking checks passed");
if (process.argv.includes("--live")) {
  checkLive().catch(error => {
    console.error(error.name, error.status ?? "", error.message);
    process.exitCode = 1;
  });
}
