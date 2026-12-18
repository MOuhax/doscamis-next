// TikTok Pixel for 2tskitsofficial.store checkout
// Lives in Shopify Admin → Settings → Customer events → custom pixel.
// This file is the reference copy; keep the two in sync.
//
// CompletePayment event_id = "purchase_<woo_order_id>", the same scheme as
// the Meta Purchase, so a future server-side CompletePayment can dedupe.
// No page() here, matching the Meta checkout pixel.

const PIXEL_ID = "DCINSKJC77U9NA0NGTQG";

// Checkout attribute helper (Shopify gives [{ key, value }])
function attr(checkout, key) {
  const found = (checkout?.attributes || []).find((a) => a.key === key);
  return found ? String(found.value) : undefined;
}

// Customer data for advanced matching (TikTok hashes these itself)
function userDataFrom(checkout) {
  if (!checkout) return {};
  const addr = checkout.billingAddress || checkout.shippingAddress || {};
  const rawPhone = checkout.phone || addr.phone || "";
  // TikTok wants E.164 (+39...); keep the leading + and digits only
  const phone = rawPhone.replace(/(?!^\+)\D/g, "");
  const data = {
    email: checkout.email || undefined,
    phone_number: phone.startsWith("+") ? phone : undefined,
    // Same anonymous visitor ID the website sends to TikTok (_2ts_eid)
    external_id: attr(checkout, "_meta_eid"),
  };
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  return data;
}

function loadTtq() {
  !function (w, d, t) {
    w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"], ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } }; for (var i = 0; i < ttq.methods.length; i++)ttq.setAndDefer(ttq, ttq.methods[i]); ttq.instance = function (t) {
      for (
        var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++)ttq.setAndDefer(e, ttq.methods[n]); return e
    }, ttq.load = function (e, n) {
      var r = "https://analytics.tiktok.com/i18n/pixel/events.js", o = n && n.partner; ttq._i = ttq._i || {}, ttq._i[e] = [], ttq._i[e]._u = r, ttq._t = ttq._t || {}, ttq._t[e] = +new Date, ttq._o = ttq._o || {}, ttq._o[e] = n || {}; n = document.createElement("script")
        ; n.type = "text/javascript", n.async = !0, n.src = r + "?sdkid=" + e + "&lib=" + t; e = document.getElementsByTagName("script")[0]; e.parentNode.insertBefore(n, e)
    };
    ttq.load(PIXEL_ID);
  }(window, document, "ttq");
}

function money(m) {
  return m && m.amount != null ? Number(m.amount) : 0;
}

function checkoutParams(checkout) {
  const items = checkout?.lineItems || [];
  return {
    currency: checkout?.currencyCode || "EUR",
    value: money(checkout?.totalPrice),
    content_type: "product",
    contents: items.map((i) => ({
      content_id: String(i.variant?.id || ""),
      content_type: "product",
      content_name: i.title || undefined,
      quantity: i.quantity,
      price: money(i.variant?.price),
    })),
  };
}

// ---- init ----
loadTtq();

// Re-identify only when more fields become available (e.g. email later on)
let identifiedFields = 0;
function identify(checkout) {
  const data = userDataFrom(checkout);
  const fields = Object.keys(data).length;
  if (fields > identifiedFields) {
    ttq.identify(data);
    identifiedFields = fields;
  }
}
identify(init?.data?.checkout);

function track(name, checkout, eventId) {
  identify(checkout); // email/phone may only exist later in the checkout
  ttq.track(name, checkoutParams(checkout), { event_id: eventId });
}

analytics.subscribe("checkout_started", (event) => {
  const c = event.data.checkout;
  track("InitiateCheckout", c, `ic_${c.token}`);
});

analytics.subscribe("payment_info_submitted", (event) => {
  const c = event.data.checkout;
  track("AddPaymentInfo", c, `api_${c.token}`);
});

analytics.subscribe("checkout_completed", (event) => {
  const c = event.data.checkout;
  const localOrderId = attr(c, "woo_order_id");
  const fallbackId = c.order?.id || c.token;
  const eventId = localOrderId ? `purchase_${localOrderId}` : `purchase_shopify_${fallbackId}`;
  track("CompletePayment", c, eventId);
});
