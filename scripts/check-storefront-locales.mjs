// Run against a local production build. Only read public storefront pages.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "cheerio";
import { createTranslator } from "use-intl/core";

const base = "http://127.0.0.1:" + (process.argv[2] || "3000");
const dictionary = (locale) =>
  JSON.parse(readFileSync(new URL("../src/i18n/messages/" + locale + ".json", import.meta.url), "utf8"));
function messagePaths(obj, prefix = "") {
  return Object.entries(obj).flatMap(([key, value]) => {
    if (typeof value === "object") return messagePaths(value, prefix + key + ".");
    assert.equal(typeof value, "string");
    assert(value.trim(), prefix + key);
    return [prefix + key];
  }).sort();
}

const keys = new Set();
for (const prefix of ["", "server.", "faq."]) {
  const spanish = messagePaths(dictionary(prefix + "es"));
  assert.deepEqual(spanish, messagePaths(dictionary(prefix + "en")), prefix + "messages");
  for (const key of spanish) {
    assert(!keys.has(key), "Duplicate message key " + key);
    keys.add(key);
  }
}
for (const locale of ["es", "en"]) {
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
      if (locale === "es") assert(sentence.includes(count === 1 ? "1 camiseta más" : "2 camisetas más"), sentence);
      if (locale === "en") assert(sentence.includes(count === 1 ? "1 more shirt " : "2 more shirts "), sentence);
    }
  }
}

console.log("Verified", keys.size, "Spanish and English dictionary keys and cart plurals.");
if (process.argv.includes("--offline")) process.exit(0);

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
  assert.equal(links.es, links["x-default"], path);
  const spanish = new URL(links.es);
  assert.equal(links.en, spanish.origin + "/en" + (spanish.pathname === "/" ? "" : spanish.pathname), path);
  entries.set(path, links);
});
for (const [path, links] of entries) {
  assert.deepEqual(entries.get(new URL(links.en).pathname), links, path);
  assert.deepEqual(entries.get(new URL(links.es).pathname), links, path);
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
    ["es", path],
  ]) {
    const html = await read(route);
    const $ = load(html);
    if (path === "/" || path === "/shop") {
      assert.doesNotMatch(html, /productVariants|productImages|yesWeShipWorldwideAndOfferFreeShippingEv/, route);
    }
    assert.equal($("html").attr("lang"), lang, route);
    assert.doesNotMatch(html, /@2tskits[._]official|tiktok\.com\/@2tskits|instagram\.com\/2tskits/i, route);
    for (const profile of ["https://www.instagram.com/doscamis", "https://www.tiktok.com/@doscamis"]) {
      assert.equal($('footer a[href="' + profile + '"]').text().trim(), "@doscamis", route);
    }
    assert.equal($('footer a[href="https://wa.me/447594633540"]').length, 1, route);
    assert.equal($('footer form[action="#"]').length, 0, route);
    if (path === "/contact") {
      assert.equal($('main a[href^="https://wa.me/447594633540?"]').text().trim(), "+44 7594 633540", route);
    }
    if (path === "/resi-e-rimborsi") {
      assert.doesNotMatch($("main").text(), /\{handle\}/, route);
    }
    const canonical = $('link[rel="canonical"]').attr("href");
    assert.equal(new URL(canonical).pathname, route, route);
    for (const [alternate, expected] of [
      ["es", path],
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
    if (lang === "es") {
      assert.equal($('link[hreflang="it"]').length, 0, route);
      const current = $("header details [aria-current=true]").first().clone();
      current.find('[aria-hidden="true"]').remove();
      assert.equal(current.text().trim(), "Español", route);
      const text = $("main").clone().find("script,style,svg").remove().end().text();
      assert.doesNotMatch(text, /\b(?:maglie|maglia|spedizione|carrello|aggiungi|bambino|taglia|contatti|rimborso|pagamenti)\b/i, route);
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
