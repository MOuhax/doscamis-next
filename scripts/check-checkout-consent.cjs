// Offline checkout regression test. No .env loading, database, Shopify, mail or ad calls.
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { registerHooks } = require("node:module");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs", moduleResolution: "node", jsx: "react-jsx" } });
registerHooks({
  resolve(name, context, next) {
    if (!name.startsWith("@/")) return next(name, context);
    const file = require.resolve(path.join(__dirname, "../src", name.slice(2)));
    return { shortCircuit: true, url: pathToFileURL(file).href };
  },
});

const origin = "https://doscamis.example";
Object.assign(process.env, {
  NEXT_PUBLIC_SITE_URL: origin, DATABASE_URL: "postgresql://127.0.0.1:1/offline",
  SHOPIFY_STORE_URL: "https://payment.example", SHOPIFY_PATCH_VARIANT_ID: "222",
  SHOPIFY_PRICE_VARIANT_MAP: '{"29.99":"111"}', NEXT_PUBLIC_PATCH_UPSELL_ENABLED: "true",
  NEXT_PUBLIC_DOSCAMIS_META_PIXEL_ID: "12345", DOSCAMIS_META_CONVERSIONS_API_TOKEN: "mock",
  NEXT_PUBLIC_META_PIXEL_ID: "legacy", META_CONVERSIONS_API_TOKEN: "legacy",
  META_CAPI_PURCHASE_ENABLED: "true", SHOPIFY_REQUIRE_EMAIL_MATCH: "true",
});
const calls = [];
global.fetch = async (url, options) => {
  calls.push({ url, body: JSON.parse(options.body) });
  return Response.json({ events_received: 1 });
};
const next = require("next/server");
const pending = [];
function stub(name, exports) {
  const id = name.startsWith("@/") ? path.join(__dirname, "../src", name.slice(2) + ".ts") : require.resolve(name);
  require.cache[id] = { id, filename: id, loaded: true, exports };
}
stub("next/server", { ...next, after: callback => pending.push(callback) });
stub("@/lib/airtable", { syncProcessingOrderToAirtable: async () => {} });
stub("@/lib/shopifyEmail", { sendShopifyPaidEmails: async () => {} });
const shop = require("@/lib/shopify");
// Signature verification is outside this test. Only inspect locally constructed payloads.
stub("@/lib/shopify", { ...shop, verifyShopifyWebhook: () => true });
let order;
const product = {
  id: "shirt", title: "Camiseta", slug: "camiseta", price: 29.99, quantity: 10,
  productImages: [], productVariants: [],
};
const fakeOrder = {
  findUnique: async ({ where }) => order && (where.id === order.id || where.checkoutToken === order.checkoutToken) ? order : null,
  findUniqueOrThrow: async () => order,
  findFirst: async () => order.shopifyOrderId ? order : null,
  findMany: async () => [order],
  create: async ({ data }) => {
    order = { ...data, createdAt: new Date(), items: data.items.create };
    return order;
  },
  update: async ({ data }) => Object.assign(order, data),
  updateMany: async ({ data }) => { Object.assign(order, data); return { count: 1 }; },
};
const memory = {
  order: fakeOrder, product: { findMany: async () => [product], updateMany: async () => ({ count: 1 }) },
  $transaction: async callback => callback(memory),
};
stub("@/lib/prismaDB", { prisma: memory });
assert.equal(require("@/lib/prismaDB").prisma, memory);
const consent = require("@/lib/consent");
const { canSendPurchase } = require("@/lib/checkoutConsent.server");
const { checkoutTracking } = require("@/lib/checkoutTracking");
const checkout = require("../src/app/api/shopify/checkout/route.ts").POST;
const webhook = require("../src/app/api/shopify/webhook/route.ts").POST;
const request = (body, headers = {}) => new next.NextRequest(origin + "/api/shopify/checkout", {
  method: "POST", headers: { origin, ...headers }, body: JSON.stringify(body),
});
async function submit(status, choice, locale = "es", source = origin) {
  order = undefined;
  const response = await checkout(request({
    locale, email: "test@example.com", checkoutToken: randomUUID(),
    items: [{ id: "shirt", productId: "shirt", quantity: 2, patches: ["respect"] }],
    attribution: { source: "instagram", utmCampaign: "launch" },
    meta: { fbp: "example", external_id: "sample" }, marketingConsent: choice,
    recoveryConsent: true,
  }, { origin: source, cookie: consent.CONSENT_KEY + "=" + status, "user-agent": "test-browser" }));
  assert.equal(response.status, 201);
  const url = new URL((await response.json()).checkoutUrl);
  assert.equal(url.origin, "https://payment.example");
  assert.equal(url.pathname, (locale === "en" ? "/en" : "") + "/cart/111:2,222:2");
  assert.equal(url.searchParams.get("checkout[attributes][woo_order_id]"), order.id);
  assert.equal(url.searchParams.get("checkout[attributes][patch_addon_quantity]"), "2");
  assert.equal(url.searchParams.get("checkout[email]"), "test@example.com");
  assert.equal(url.searchParams.get("ref"), "2tskits-next");
  assert.equal(order.recoveryConsent, false);
  assert.equal(Number(order.total), 64.96);
  return url;
}
async function notify(paid, id = order.id) {
  const response = await webhook(request({
    id: 987, email: order.email, total_price: "64.96", financial_status: paid ? "paid" : "pending",
    note_attributes: [{ name: "woo_order_id", value: id }, { name: "_meta_eid", value: "sample" }],
    _doscamisMarketingV1: { accepted: true, recordedAt: new Date().toISOString(), pixel: "12345" },
    order_status_url: "https://payment.example/private",
  }, { "x-shopify-topic": paid ? "orders/paid" : "orders/create" }));
  assert.equal(response.status, 200);
  while (pending.length) await pending.shift()();
}
function renderCheckout() {
  const { createElement } = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { IntlProvider } = require("use-intl");
  const { clientMessages } = require("../src/i18n/messages.ts");
  const cartDetails = {
    sample: { id: "sample", name: "Camiseta de España", price: 32.48, basePrice: 29.99,
      image: "/images/no-image.svg", attribute: { name: "LOPEZ", number: "10" },
      size: "M", quantity: 3, patches: [{ label: "Respect" }] },
  };
  stub("@/hooks/useCart", { useCart: () => ({ cartCount: 3, totalPrice: 97.44, cartDetails }) });
  stub("next/navigation", { useRouter: () => ({}) });
  const SideCart = require("../src/components/Common/CartSidebarModal/index.tsx").default;
  const CheckoutPage = require("../src/components/Checkout/CheckoutPage.tsx").default;
  for (const locale of ["es", "en"]) {
    const messages = clientMessages[locale];
    const html = renderToStaticMarkup(createElement(IntlProvider,
      { locale, messages, timeZone: "Europe/Madrid" }, createElement(CheckoutPage)));
    for (const key of ["checkoutSecure", "emailAddress", "checkoutOrderNotes", "checkoutEditCart",
      "checkoutYourOrder", "checkoutPatchAddon", "checkoutContinueToPayment"]) {
      assert.ok(html.includes(messages[key]), key);
    }
    const $ = require("cheerio").load(html);
    const toggle = $('button[type="button"][aria-controls="order-details"]');
    assert.equal(toggle.attr("aria-expanded"), "false");
    assert.equal(toggle.find("img").length, 1);
    assert.ok($("#order-details").hasClass("hidden"));
    assert.ok($("#order-details").hasClass("lg:block"));
    assert.equal($("#order-details img").length, 1);
    assert.ok($("#order-details").text().includes(messages.checkoutPatchAddon + ": Respect"));
    const total = locale === "es" ? "67,45" : "67.45";
    assert.ok($("#order-details").text().includes("M / LOPEZ / 10"));
    assert.ok(toggle.text().includes(total));
    assert.ok($("#order-details dl dd").last().text().includes(total));
    assert.equal($('input[type="email"][required]').length, 1);
    assert.equal($('details textarea[maxlength="255"]').length, 1);
    assert.equal($('button[type="submit"]').length, 1);
    const cart = require("cheerio").load(renderToStaticMarkup(createElement(IntlProvider,
      { locale, messages, timeZone: "Europe/Madrid" }, createElement(SideCart))));
    assert.equal(cart("section").attr("aria-label"), messages.cartOffer);
    assert.ok(cart("section ol li").length >= 3);
    assert.ok(cart(".modal-content").text().includes("LOPEZ / 10"));
    assert.ok(cart("dl").text().includes(messages.promotionDiscount));
    assert.equal(cart("dl dd").last().text(), $("#order-details dl dd").last().text());
    assert.ok(html.includes(locale === "es" ? 'href="/cart"' : 'href="/en/cart"'));
  }
}
async function run() {
  renderCheckout();
  for (const [locale, pattern] of [["es", /sesión de pago/], ["en", /checkout session/]]) {
    const result = await checkout(request({ locale }));
    assert.equal(result.status, 400);
    assert.match((await result.json()).error, pattern);
  }
  for (const [status, choice, source] of [
    ["", true], ["rejected", true], ["accepted", false], ["accepted", "true"],
    ["accepted", undefined], ["accepted", true, "https://other.example"],
  ]) {
    const url = await submit(status, choice, "es", source);
    assert.equal(url.href.includes("_meta_"), false);
    assert.equal(order.source, null);
    assert.equal(order.utmCampaign, undefined);
    assert.equal(canSendPurchase(order.shopifyPayload), false);
    await notify(false);
    await notify(true);
    assert.equal(calls.length, 0);
  }
  await submit("accepted", true);
  await notify(true, "different-order");
  assert.equal(calls.length, 0);
  const url = await submit("accepted", true, "en");
  assert.equal(url.searchParams.get("checkout[attributes][_meta_fbp]"), "example");
  assert.equal(order.utmCampaign, "launch");
  await notify(false);
  assert.equal(canSendPurchase(order.shopifyPayload), true);
  assert.equal(calls.length, 0);
  await notify(true);
  await notify(true);
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /\/12345\/events$/);
  assert.equal(calls[0].body.access_token, "mock");
  assert.equal(calls[0].body.data[0].event_id, "purchase_" + order.id);
  assert.equal(calls[0].body.data[0].event_source_url, origin + "/checkout");
  delete process.env.DOSCAMIS_META_CONVERSIONS_API_TOKEN;
  assert.equal(canSendPurchase(order.shopifyPayload), false);
  global.window = { location: new URL(origin + "/checkout"), localStorage: {
    getItem: () => JSON.stringify({ source: "instagram" }),
  }};
  global.document = { cookie: "_fbp=example; " + consent.CONSENT_KEY + "=rejected" };
  assert.deepEqual(checkoutTracking(), {});
  document.cookie = "_fbp=example; " + consent.CONSENT_KEY + "=accepted";
  assert.equal(checkoutTracking().attribution.source, "instagram");
  assert.equal(checkoutTracking().meta.fbp, "example");
  document.cookie = "";
  assert.deepEqual(checkoutTracking(), {});
  console.log("Offline checkout checks passed: language, consent, recovery, variant lines, redirect, purchase and duplicate handling.");
}
run().catch(error => { console.error(error); process.exitCode = 1; });
