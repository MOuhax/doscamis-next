// Meta Pixel for 2tskitsofficial.store checkout
// Lives in Shopify Admin → Settings → Customer events → custom pixel.
// This file is the reference copy; keep the two in sync.
//
// Purchase eventID = "purchase_<woo_order_id>" so it dedupes with the
// server-side Purchase from src/app/api/shopify/webhook/route.ts.
// No PageView here: checkout PageViews are browser-only (no CAPI copy) and
// dragged down PageView coverage in Events Manager.

const PIXEL_ID = "1592344279336019";

// Checkout attribute helper (Shopify gives [{ key, value }])
function attr(checkout, key) {
  const found = (checkout?.attributes || []).find((a) => a.key === key);
  return found ? String(found.value) : undefined;
}

// Customer data for advanced matching (Meta hashes these itself)
function userDataFrom(checkout) {
  if (!checkout) return {};
  const addr = checkout.billingAddress || checkout.shippingAddress || {};
  const data = {
    em: checkout.email || undefined,
    ph: (checkout.phone || addr.phone || "").replace(/\D/g, "") || undefined,
    fn: addr.firstName || undefined,
    ln: addr.lastName || undefined,
    ct: addr.city || undefined,
    zp: addr.zip || undefined,
    country: addr.countryCode ? addr.countryCode.toLowerCase() : undefined,
    external_id: attr(checkout, "_meta_eid"),
  };
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  return data;
}

// Carry the ad click over from 2tskitsofficial.com, when available
async function restoreMetaCookies(checkout) {
  try {
    const fbc = attr(checkout, "_meta_fbc");
    const fbp = attr(checkout, "_meta_fbp");
    if (fbc) await browser.cookie.set(`_fbc=${fbc}; path=/; max-age=7776000`);
    if (fbp) await browser.cookie.set(`_fbp=${fbp}; path=/; max-age=7776000`);
  } catch (e) {
    // best effort
  }
}

function loadFbq() {
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0";
    n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
    s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
}

function money(m) {
  return m && m.amount != null ? Number(m.amount) : 0;
}

function checkoutParams(checkout) {
  const items = checkout?.lineItems || [];
  return {
    currency: checkout?.currencyCode || "EUR",
    value: money(checkout?.totalPrice),
    num_items: items.reduce((n, i) => n + (i.quantity || 0), 0),
    content_type: "product",
    content_ids: items.map((i) => String(i.variant?.id || "")).filter(Boolean),
    contents: items.map((i) => ({
      id: String(i.variant?.id || ""),
      quantity: i.quantity,
      item_price: money(i.variant?.price),
    })),
  };
}

// ---- init ----
const initCheckout = init?.data?.checkout;
const ready = restoreMetaCookies(initCheckout).then(() => {
  loadFbq();
  fbq("init", PIXEL_ID, userDataFrom(initCheckout));
});

function track(name, params, eventID) {
  ready.then(() => fbq("track", name, params || {}, eventID ? { eventID } : undefined));
}

// ---- events ----
analytics.subscribe("checkout_started", (event) => {
  const c = event.data.checkout;
  track("InitiateCheckout", checkoutParams(c), `ic_${c.token}`);
});

analytics.subscribe("payment_info_submitted", (event) => {
  const c = event.data.checkout;
  track("AddPaymentInfo", checkoutParams(c), `api_${c.token}`);
});

analytics.subscribe("checkout_completed", (event) => {
  const c = event.data.checkout;
  const localOrderId = attr(c, "woo_order_id");
  const fallbackId = c.order?.id || c.token;
  const eventID = localOrderId ? `purchase_${localOrderId}` : `purchase_shopify_${fallbackId}`;
  track("Purchase", checkoutParams(c), eventID);
});
