# DosCamis launch review · 29 December 2026

**Decision — hold paid traffic and public orders.** Prepare content and a private DosCamis preview now. The checkout translations and consent controls passed local tests. End-to-end payment and ad delivery are still unverified. This was a source and local preview review, with read-only Spanish catalog and search checks. No ad manager, DNS, hosting dashboard, Shopify admin, inbox or production order was tested.

## Before exposing the storefront

| Priority | Who | What must be true |
| --- | --- | --- |
| 1 | Store owner | Confirm the DosCamis hosting project, database, inventory ownership, Shopify store, order emails, admin access and webhook destination. The local app database host differs from the dedicated catalog. The checkout reserves stock and creates pending orders. Never test with a real Italian order, pixel or shared inventory. |
| 2 | Store owner + developer | Verify the Spanish and English flows on the dedicated preview. Check the language and tags on the externally hosted payment page separately. |
| 3 | Store owner | Keep proof of authenticity, supply and rights to use product photography, club marks, player imagery and music. Resolve products of uncertain origin before any ads or catalog submission. Do not imply official affiliation. [Google Ads counterfeit policy](https://support.google.com/adspolicy/answer/176017) and [TikTok intellectual property policy](https://ads.tiktok.com/resources/help/article/tiktok-ads-policy-intellectual-property-infringement?lang=en) |
| 4 | Store owner | Confirm legal seller name, tax and registry details as applicable, contact and return address, customer service channels and VAT/import costs for Spain. The site still has a UK address, UK WhatsApp number and an Italian support address as fallback. Confirm ownership of both @doscamis handles. Replace anything that belongs only to the other store. Review the policies with Spanish counsel. [LSSI art. 10 and 21–22](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758) |
| 5 | Store owner | Confirm standard versus express service, free shipping geography, 6–10 working days, an extra 4–6 days for personalisation, gift keyring availability, patch fees, payment logos, price history, returns and the terms of the 3×2, 5×3, 7×4 offer. Remove any unverified promise before publishing. Confirm permissions for inherited customer photos, product reviews and any archived seasonal posters. |
| 6 | Store owner + developer | Publish the return address, withdrawal instructions and model form, and verify the refund process. For a launch extending into 25 January 2027, prepare the direct withdrawal function, explicit confirmation and timestamped durable receipt described by Spain's new article 106 bis. The existing general contact link does not implement that workflow. [BOE articles 97, 102–108 and Annex B](https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555#a1-15) |

### Protected checkout findings

* The DosCamis checkout checks the current cookie, an explicit request flag and the same origin before using ad attribution. It sets recoveryConsent to false. When DosCamis Meta server events are configured, an opted-in order carries a local permission record in the existing order JSON. Incoming provider data cannot grant permission. The purchase handler requires this record, the same pixel and an exact local order ID. Old orders without the record are excluded.
* Consent is recorded at submission. Later browser changes do not reach a previously submitted order or Shopify-hosted scripts. Verify the full withdrawal process separately. The legacy Shopify pixel examples in docs point to the other store. Do not use them for DosCamis.
* Run `node scripts/check-checkout-consent.cjs` for the offline checkout tests with synthetic products, payment links, notifications and ad services.
* Keep legacy purchase tracking and recovery off pending review. Require separate permission for recovery messages. A cookie choice is not an email subscription. Do not schedule a recovery cron or reuse the Italian customer list.
* Before launch, verify consent on both sides of the handoff and test the purchase signal on the paid order only. Use the same event ID for both copies of a purchase. Never infer a paid order from the public thank-you URL. I found no verified GA4 purchase integration here. Shopify-side tags need a separate check by the owner.
* The code now blocks nonessential storefront tags until acceptance, provides a footer control, and removes known first-party marketing identifiers on withdrawal. Review the actual vendor list, purposes, expiry, transfers, granular controls and consent records with your privacy adviser. This review does not certify legal compliance. [AEPD cookie guide](https://www.aepd.es/guias/guia-cookies.pdf) · [Google consent implementation](https://developers.google.com/tag-platform/security/guides/consent)

## Configuration for the DosCamis project only

Do not copy the Italian environment. The checked files are local development settings. Localhost is expected locally. Use the actual hosting configuration for the release check. Keep server secrets out of source control and chat.

| Setting | Action |
| --- | --- |
| NEXT_PUBLIC_SITE_URL, SITE_URL, NEXTAUTH_URL | Set the production origin to https://doscamis.com if using the apex domain. Set SITE_NAME to DosCamis. Use one HTTPS host and redirect the other. |
| DATABASE_URL, DOSCAMIS_CATALOG_URL | Verify the intended isolated backend, including order tables and stock, before any write. A matching string alone is insufficient. Do not change the Italian project. |
| NEXT_PUBLIC_ALGOLIA_PROJECT_ID, NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY, NEXT_PUBLIC_ALGOLIA_INDEX, NEXT_PUBLIC_ALGOLIA_INDEX_EN | Use the restricted public search key and the existing doscamis_products_es and doscamis_products_en indexes. |
| NEXT_PUBLIC_DOSCAMIS_SUPPORT_EMAIL | Set a working branded mailbox. Until supplied, the displayed fallback remains contact@2tskitsofficial.store. |
| DOSCAMIS_CONTACT_TO, DOSCAMIS_CONTACT_FROM | Set a monitored recipient and verified sender. Use dedicated RESEND_API_KEY or EMAIL_SERVER_HOST, EMAIL_SERVER_PORT, EMAIL_SERVER_USER and EMAIL_SERVER_PASSWORD. Without delivery settings the page offers an email link. Check SPF, DKIM and DMARC, then test delivery and replies with internal addresses. |
| NEXT_PUBLIC_DOSCAMIS_GA_ID or NEXT_PUBLIC_DOSCAMIS_GTM_ID | Choose one. Direct GA4 takes precedence. For GTM configure consent, event triggers and ecommerce data mapping in the container. |
| NEXT_PUBLIC_DOSCAMIS_META_PIXEL_ID, DOSCAMIS_META_CONVERSIONS_API_TOKEN | Use only the DosCamis dataset. These credentials also enable consented server purchase events. Set META_CAPI_PURCHASE_ENABLED=false to keep purchase delivery off until ready. |
| NEXT_PUBLIC_DOSCAMIS_TIKTOK_PIXEL_ID, DOSCAMIS_TIKTOK_EVENTS_API_TOKEN | Optional TikTok browser and server settings. Only activate for a planned channel. |
| DOSCAMIS_META_TEST_EVENT_CODE, DOSCAMIS_TIKTOK_TEST_EVENT_CODE | Use only with isolated test datasets. Remove both before live campaigns. |
| NEXT_PUBLIC_DOSCAMIS_POSTHOG_KEY | Optional. Leave off pending privacy review. Existing proxy targets the US region. Replay and automatic interaction capture are disabled. |

Rebuild after public variable changes. Never set the inherited exit capture flag. Run `node scripts/check-doscamis-launch.cjs --env-only` with the intended environment in CI. Without the flag it checks local files. It prints setting status, never secret values. A passing result cannot certify account ownership or payments.

## Evidence and repeatable checks

* Read-only Spanish catalog snapshot — 1,730 active, 1,724 in stock, 1,680 in stock and listed. All active items had variants and positive effective prices. One in-stock product lacked a gallery and variant image, `brasile-completino-bambino-away-2024-25`. Supply an approved image or exclude it before promoting the kids’ range. No inventory was changed.
* Local Next.js preview with the dedicated catalog in read-only mode — home, LaLiga, retro, kids, Spain, Europe and a Real Madrid product responded successfully. The sample product displayed €29.99 in structured data. Sitemap contained 3,774 unique locations on the intended origin. The preview also verified cookie settings and share images on campaign pages. No full production build, real-device performance run or live domain check.
* 25 live Algolia queries passed with analytics disabled. Updated expectations for a current Valencia shirt and Osasuna as a valid LaLiga result. No index changes.
* TypeScript, 730 bilingual dictionary keys, shop ordering, team filters, sizes, patches and bundle calculations were checked. Run `npm run catalog:check-shop`, `npm run catalog:check-product`, `node scripts/check-storefront-locales.mjs --offline` and `node_modules/.bin/tsc --noEmit --incremental false`.
* Run `node scripts/check-marketing.cjs` alone, with `--gtm`, and with `--unconfigured`. The tests mock browser and network calls and check consent, withdrawal, browser/server IDs, duplicate opt-in, missing IDs and rejection of forged Purchase event types. No provider received an event.

## Before spending the first euro

1. In an isolated preview, exercise one shirt, mixed-price bundles and a personalised kit with patches. Three €29.99 shirts should total €59.98, five €89.97 and seven €119.96 before extras. Compare checkout, captured payment, confirmation email, inventory and refund. Test abandonment and cancellation too.
2. After connecting the verified domain, check HTTPS, apex/www redirects, both languages, mobile navigation, size choice, cart, payment return and support. Check redirects with UTMs and ad click IDs. Verify DNS ownership in Search Console and ad platforms. Submit /sitemap.xml. Test the actual ad destinations on mobile data, including the large kids’ collection.
3. Use a clean session for decline, acceptance and withdrawal. Inspect browser requests, tag debug tools and server events. On decline expect no optional ad or analytics calls. After accepting on a product page expect one view, then one add per action. Confirm a single paid conversion with order ID, EUR, discounts and correct value, no second sale on reload, and no events in the Italian accounts. [Google ecommerce guide](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce)
4. For Shopping or dynamic catalog ads prepare a separate approved feed matching each platform's content IDs, product links, image URLs, price, availability, sizes, condition, brand and identifiers where assigned. No live feed was verified. Avoid publishing the full shared catalog automatically.
5. Only after all relevant checks pass, use the [campaign plan](doscamis-campaigns.md). No advertising budget, account connection, email campaign, public launch or domain change was made.
