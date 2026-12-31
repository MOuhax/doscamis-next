// Offline regression tests. Run with node scripts/check-marketing.cjs.
// Keep all requests, tags, cookies and IDs inside this process.
const assert = require("node:assert/strict");
const { registerHooks } = require("node:module");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs", moduleResolution: "node" } });
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) {
      return { shortCircuit: true, url: pathToFileURL(path.join(__dirname, "../src", specifier.slice(2) + ".ts")).href };
    }
    return next(specifier, context);
  },
});
const configured = !process.argv.includes("--unconfigured");
for (const [key, value] of Object.entries({
  NEXT_PUBLIC_DOSCAMIS_META_PIXEL_ID: "123",
  NEXT_PUBLIC_DOSCAMIS_TIKTOK_PIXEL_ID: "test-pixel",
  NEXT_PUBLIC_DOSCAMIS_GA_ID: "G-TEST",
  DOSCAMIS_META_CONVERSIONS_API_TOKEN: "test-meta",
  DOSCAMIS_TIKTOK_EVENTS_API_TOKEN: "test-tiktok",
})) {
  if (configured) process.env[key] = value;
  else delete process.env[key];
}
const useGTM = configured && process.argv.includes("--gtm");
if (useGTM) {
  delete process.env.NEXT_PUBLIC_DOSCAMIS_GA_ID;
  process.env.NEXT_PUBLIC_DOSCAMIS_GTM_ID = "GTM-TEST";
} else delete process.env.NEXT_PUBLIC_DOSCAMIS_GTM_ID;
const requests = [], scripts = [], cookies = new Map();
let reloads = 0;
global.fetch = async (url, options) => {
  requests.push({ url, body: JSON.parse(options.body) });
  return Response.json({ events_received: 1, code: 0 });
};
global.window = Object.assign(new EventTarget(), {
  location: new URL("https://doscamis.com/shop?fbclid=test&ttclid=test"),
  localStorage: { removeItem() {} },
});
window.location.reload = () => reloads++;
global.document = {
  referrer: "",
  head: { appendChild(script) { scripts.push(script.src); } },
  createElement() { return {}; },
  get cookie() { return [...cookies].map(([k,v]) => k + "=" + v).join("; "); },
  set cookie(value) {
    const [key, val] = value.split(";")[0].split("=");
    if (value.includes("Max-Age=0")) cookies.delete(key);
    else cookies.set(key, val);
  },
};
const consent = require("../src/lib/consent.ts");
const meta = require("../src/lib/meta-pixel.ts");
const tiktok = require("../src/lib/tiktok-pixel.ts");
const ga = require("../src/lib/ga.ts");
const item = { content_ids: ["sample"], content_type: "product", content_name: "Test", value: 29.99, currency: "EUR" };
function simulateClick() {
  meta.trackEvent("AddToCart", item);
  ga.trackGAEvent("add_to_cart", {value: item.value});
  tiktok.trackTikTokPageView();
}
const stop = consent.onConsentedView(() => {
  meta.trackEvent("ViewContent", item);
  ga.trackGAEvent("view_item", {value: item.value});
});
simulateClick();
assert.equal(cookies.size, 0);
consent.setConsentStatus("rejected");
simulateClick();
assert.equal(scripts.length + requests.length, 0);
assert.equal(window.dataLayer, undefined);
consent.setConsentStatus("accepted");
consent.setConsentStatus("accepted");
simulateClick();
stop();
assert.equal(scripts.length, configured ? 2 : 0);
assert.equal(requests.length, configured ? 4 : 0);
if (configured) {
  if (useGTM) {
    assert.equal(window.dataLayer[0][0], "consent");
    assert.deepEqual(window.dataLayer.filter(x => x.event).map(x => x.event), ["view_item", "add_to_cart"]);
  } else {
    assert.deepEqual(window.dataLayer.map(x => x[0]), ["consent", "js", "config", "event", "event"]);
    assert.equal(window.dataLayer[3][1], "view_item");
  }
  assert.equal(cookies.has("_fbp"), true);
  assert.equal(cookies.has("_2ts_ttclid"), true);
  for (const {url, body} of requests) {
    const metaCopy = url.includes("meta");
    const browser = (metaCopy ? window.fbq.queue : window.ttq).find(args =>
      args[0] === "track" && args[1] === (body.event_name || body.event));
    assert.equal(metaCopy ? browser[3].eventID : browser[3].event_id, body.event_id);
  }
} else assert.equal(window.dataLayer, undefined);
consent.setConsentStatus("rejected");
assert.equal(reloads, 1);
assert.deepEqual([...cookies.keys()], [consent.CONSENT_KEY]);
simulateClick();
assert.equal(requests.length, configured ? 4 : 0);

async function checkServer() {
  const { NextRequest } = require("next/server");
  for (const route of ["meta-conversions", "tiktok-events"]) {
    const { POST } = require("../src/app/api/" + route + "/route.ts");
    const post = (status, origin = "https://doscamis.com", event = "ViewContent") =>
      POST(new NextRequest("https://doscamis.com/api/" + route, {
        method: "POST", headers: {origin, cookie: consent.CONSENT_KEY + "=" + status},
        body: JSON.stringify({ event, event_name: event, event_id: "sample" }),
      }));
    const before = requests.length;
    assert.equal((await post("")).status, 403);
    assert.equal((await post("rejected")).status, 403);
    assert.equal((await post("accepted", "https://example.com")).status, 403);
    assert.equal((await post("accepted", undefined, "Purchase")).status, configured ? 400 : 204);
    assert.equal(requests.length, before);
    assert.equal((await post("accepted")).status, configured ? 200 : 204);
    assert.equal(requests.length, before + Number(configured));
  }
  console.log("Offline consent, tag, event and API checks passed", configured ? "(mock IDs)" : "(no IDs)");
}
checkServer().catch(err => { console.error(err); process.exitCode = 1; });
