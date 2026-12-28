// Run against a local production build. Only read public storefront pages.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "cheerio";
import { createTranslator } from "use-intl/core";

const base = "http://127.0.0.1:" + (process.argv[2] || "3000");
const dictionary = (locale) =>
  JSON.parse(readFileSync(new URL("../src/i18n/messages/" + locale + ".json", import.meta.url), "utf8"));
const keys = new Set();
for (const prefix of ["", "server.", "faq."]) {
  const italian = Object.keys(dictionary(prefix + "it")).sort();
  assert.deepEqual(italian, Object.keys(dictionary(prefix + "en")).sort(), prefix + "messages");
  for (const key of italian) {
    assert(!keys.has(key), "Duplicate message key " + key);
    keys.add(key);
  }
}
for (const locale of ["it", "en"]) {
  const t = createTranslator({
    locale,
    messages: dictionary(locale),
    onError(error) { throw error; },
  });
  for (const count of [1, 2]) {
    const values = { count, take: 3, pay: 2, free: count, strong: (text) => text };
    for (const key of ["cartToGo", "cartWonHelp", "cartEarned"]) t(key, { count, amount: "€29.99" });
    for (const key of ["nextShirtOffer"]) {
      const sentence = t.rich(key, values);
      if (locale === "en") assert(sentence.includes(count === 1 ? "1 more shirt " : "2 more shirts "), sentence);
    }
  }
}

async function read(path) {
  const response = await fetch(base + path, { redirect: "manual" });
  assert.equal(response.status, 200, path);
  return response.text();
}

const xml = load(await read("/sitemap.xml"), { xml: true });
const entries = new Map();
xml("url").each((_, element) => {
  const loc = xml(element).find("loc").text();
  const path = new URL(loc).pathname;
  if (path.startsWith("/blog")) {
    assert.equal(xml(element).find("[hreflang]").length, 0);
    return;
  }
  assert(!path.startsWith("/en/blog"));
  const links = Object.fromEntries(
    xml(element)
      .find("[hreflang]")
      .toArray()
      .map((a) => [xml(a).attr("hreflang"), xml(a).attr("href")]),
  );
  assert.equal(links.it, links["x-default"], path);
  const italian = new URL(links.it);
  assert.equal(links.en, italian.origin + "/en" + (italian.pathname === "/" ? "" : italian.pathname), path);
  entries.set(path, links);
});
for (const [path, links] of entries) {
  assert.deepEqual(entries.get(new URL(links.en).pathname), links, path);
  assert.deepEqual(entries.get(new URL(links.it).pathname), links, path);
}

const sample = ["products", "categories", "squadre"].map((section) =>
  [...entries.keys()].find((path) => path.startsWith("/" + section + "/")),
);
const pages = [...entries.keys()].filter((path) => !path.startsWith("/en") && !path.slice(1).includes("/"));
for (const path of [...pages, ...sample, "/cart", "/wishlist", "/my-account"]) {
  assert(path);
  const englishPath = path === "/" ? "/en" : "/en" + path;
  for (const [lang, route] of [
    ["en", englishPath],
    ["it", path],
  ]) {
    const html = await read(route);
    const $ = load(html);
    if (path === "/" || path === "/shop") {
      assert.doesNotMatch(html, /productVariants|productImages|yesWeShipWorldwideAndOfferFreeShippingEv/, route);
    }
    assert.equal($("html").attr("lang"), lang, route);
    const canonical = $('link[rel="canonical"]').attr("href");
    assert.equal(new URL(canonical).pathname, route, route);
    for (const [alternate, expected] of [
      ["it", path],
      ["en", englishPath],
      ["x-default", path],
    ]) {
      const href = $('link[hreflang="' + alternate + '"]').attr("href");
      assert.equal(new URL(href).pathname, expected, route);
    }
    const target = lang === "en" ? path : englishPath;
    for (const section of ["header", "footer"]) {
      const menu = $(section + " details").has("a[hreflang]");
      assert.equal(menu.find("a[hreflang]").attr("href"), target, route);
      assert.equal(menu.find('[aria-current="true"]').attr("lang"), lang, route);
    }
    if (lang === "en") {
      assert.doesNotMatch(html, /(?:shipping|delivery) (?:to|in) Italy is free|free (?:shipping|delivery) (?:to|in) Italy/i, route);
      const offer = "Free shipping and free customization.";
      if (path === "/" || path === "/squadre" || sample.includes(path)) {
        for (const selector of ['meta[name="description"]', 'meta[property="og:description"]']) {
          assert($(selector).attr("content")?.includes(offer), route + " " + selector);
        }
      }
      if (path === "/squadre" || path.startsWith("/squadre/") || path.startsWith("/categories/")) {
        assert($("main p").text().includes(offer), route);
      }
      for (const a of $('a[href^="/"]:not([hreflang])').toArray()) {
        const href = $(a).attr("href");
        assert(/^\/en(?:\/|$)|^\/checkout$/.test(href), route + " links to " + href);
      }
      $("script,style,svg").remove();
      assert.doesNotMatch(
        $("body").text(),
        /\b(?:maglie?|maglia|spedizione|carrello|acquista|aggiungi|bambino|taglia|contatti|rimborso|pagamenti)\b/i,
        route,
      );
    }
  }
}
console.log("Verified", entries.size, "sitemap entries and", pages.length + sample.length + 3, "page pairs.");
