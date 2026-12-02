// 2TSKits — Meta Pixel on the Shopify checkout.
// Paste into Shopify Admin → Settings → Customer events → Add custom pixel
// (or replace the existing Meta custom pixel). Permission: "Not required",
// data sale: "Data collected does not qualify as data sale".
//
// Event IDs must match the server:
//   Purchase  → "purchase_" + woo_order_id  (src/app/api/shopify/webhook/route.ts)
// woo_order_id, _meta_eid etc. are checkout attributes set by
// src/lib/shopify.ts buildShopifyCheckoutUrl / src/app/api/shopify/checkout.

!function (f, b, e, v, n, t, s) {
  if (f.fbq) return; n = f.fbq = function () {
    n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
  };
  if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
  t = b.createElement(e); t.async = !0; t.src = v;
  s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
}(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

const PIXEL_ID = "2108880830025920";
let initialized = false;

function attr(checkout, key) {
  const found = (checkout.attributes || []).find((a) => a.key === key);
  return found ? found.value : undefined;
}

// external_id is the same visitor ID the site and the server send, so Meta
// can tie checkout events to the shopper who clicked the ad.
function init(checkout) {
  if (initialized) return;
  initialized = true;
  const externalId = attr(checkout, "_meta_eid");
  fbq("init", PIXEL_ID, externalId ? { external_id: externalId } : {});
}

function eventData(checkout) {
  return {
    value: Number((checkout.totalPrice && checkout.totalPrice.amount) || 0),
    currency: checkout.currencyCode || "EUR",
    content_type: "product",
    num_items: (checkout.lineItems || []).reduce((n, line) => n + line.quantity, 0),
  };
}

function track(eventName, prefix, event) {
  const checkout = event.data.checkout;
  init(checkout);
  const orderId = attr(checkout, "woo_order_id");
  fbq("track", eventName, eventData(checkout), orderId ? { eventID: prefix + orderId } : {});
}

analytics.subscribe("checkout_started", (event) => track("InitiateCheckout", "ic_", event));
analytics.subscribe("payment_info_submitted", (event) => track("AddPaymentInfo", "api_", event));
analytics.subscribe("checkout_completed", (event) => track("Purchase", "purchase_", event));
