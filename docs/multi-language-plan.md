# Multi-language plan (EN → ES/FR)

Status: **English storefront and checkout page implemented locally. Order emails deferred.**
Written 2026-11-25.

## Why

- Search Console shows impressions from all over Europe (Czech Republic, Germany, the Netherlands), not just Italy.
- Paid ads are planned for Spain, France and the rest of Europe.
- The site is Italian-only today, so those visitors land on pages they can't read.

## Key decisions

1. **Italian stays at the root URL**; other languages go under subpaths: `/en/`, then `/es/`, `/fr/`.
   This keeps existing Italian URLs and rankings untouched.
2. **English first**, as the general "Europe" version (DE, NL, CZ, etc.).
3. **Spanish and French right after English.** Ad traffic in ES/FR converts much better in the local language. Once the i18n system exists, each extra language is mostly translation work.
4. **No automatic IP/geo redirects.** They can block Googlebot from seeing language versions. Use a language switcher plus an optional "View this site in English?" banner.
5. Keep the copy rules: no "replica" / "ufficiali" wording in any language (see project memory).

## English storefront implementation (2026-12-16)

- Italian URLs remain unprefixed. The English routes in `src/app/[locale]` use the same slugs and share the storefront components. Only English is enabled in this segment. The blog stays Italian-only.
- Keep the keys paired under `src/i18n/messages`. Only shared client copy belongs in `it.json` and `en.json`. Use `server.it.json` and `server.en.json` for server-rendered text, including long policies. The FAQ pages pass `faq.it.json` or `faq.en.json` to the interactive FAQ. Server components read `messages[locale]`. Client components use `useCopy()` for plain text and `useTranslations()` for messages with variable word order and plurals.
- The header and footer list languages by their native names. Explicit links always win. The Italian homepage can suggest English if the shopper selected it previously or uses an English browser. Dismissing the suggestion saves Italian. Neither choice redirects the shopper.
- Switching languages loads the equivalent document with its own HTML language. The link keeps the query string and fragment. On ordinary same-tab switches, `src/i18n/transfer.ts` saves filters, sort order, list length or a product draft and scroll position in session storage. The destination consumes the draft once and ignores drafts older than 60 seconds. Keep personalisation out of URLs. Without storage the links still work.
- Keep listing payloads compact with `src/lib/productCard.ts`. Send the images, sizes and fields needed by cards and filters. Keep full galleries and variant records on the product page.
- Use the storefront Link from `src/i18n/client.tsx` for internal navigation. Add new translated paths to the allowlist in `src/i18n/routes.ts` and include both languages in metadata and the sitemap. Checkout page links are localized. The Shopify redirect only gains `/en` for English checkouts; never change it otherwise without approval.
- Catalogue display names use reviewed translations in `src/i18n/messages/catalogue.en.json`, then football terminology rules in `src/i18n/catalogue.ts`. Source titles and filter values remain unchanged. English SEO descriptions are generated. Database translation tables and full translations of free-form descriptions remain open.
- Preview all active product and category names with `npx ts-node --transpile-only --compiler-options '{"module":"CommonJS","moduleResolution":"node"}' scripts/preview-english-catalogue.ts`. The script only reads catalogue records.
- English search falls back to the current Algolia index. To use a dedicated index, set `NEXT_PUBLIC_ALGOLIA_INDEX_EN` to a separate name and run `npm run algolia:reindex -- --en` before deploying the configured build. The command replaces the contents of that index. The existing Italian index name stays unchanged.
- With a local production server running, use `node scripts/check-storefront-locales.mjs 3000` to check dictionary keys, offer plurals, listing data, language links, sitemap coverage, navigation, and static and dynamic page pairs.
- For a browser regression check, switch languages after filtering by team and size, sorting and loading more products. Repeat with a personalised shirt and verify the size, name, number, patches, quantity and cart. Check the menu using Escape and a 320 px viewport.
- For Spanish, add the locale and region in `src/i18n/routes.ts`, register all three dictionaries in `messages.ts`, review catalogue terms, search, date and price formatting and replace remaining language-specific branches. Extend the page-pair checks before enabling Spanish links. Prisma title standardisation is a separate follow-up.

## Original Italian site inventory

| Area | Today | Location |
|---|---|---|
| HTML lang | Hard-coded `lang="it"` | `src/app/layout.tsx` |
| hreflang / alternates | None | metadata in layouts/pages |
| Static UI text | Italian hard-coded in components | see file list below |
| URLs | Italian slugs (`/chi-siamo`, `/politica-di-spedizione`, `/resi-e-rimborsi`, `/conformita-gdpr`, `/squadre`) | `src/app/(site)/` |
| Product / category content | Italian only | Prisma `Product.title`, `Product.description`, `Category.title`, `Category.description`, `AdditionalInformation`, `AttributeValue.title` |
| SEO titles/meta | Italian generators | `src/lib/productSeo.ts`, `src/lib/categorySeo.ts`, `SeoSetting` model |
| Blog | Italian only | `src/lib/blog.ts`, `src/app/(site)/blog/` |
| Search | One Algolia index (Italian) | `scripts/reindex-algolia.ts` |
| Emails | Italian | `src/lib/emailTemplate.ts`, `src/lib/orderEmail.ts`, `src/lib/shopifyEmail.ts` |
| Sitemap | Italian URLs only | `src/app/sitemap.ts`, `next-sitemap.config.js` |
| Checkout | Italian | `src/components/Checkout/CheckoutPage.tsx`, `src/app/(site)/checkout/` |

Files with hard-coded Italian UI text (starting list; grep for more):

- `src/app/(site)/page.tsx`, `faq/`, `politica-di-spedizione/`, `squadre/`, `blog/`
- `src/components/Footer/index.tsx`
- `src/components/Home/Hero/FooterFeature.tsx`, `src/components/Home/BestSeller/SingleItem.tsx`
- `src/components/ExitIntent/ExitIntentPopup.tsx`
- `src/components/Faq/FaqPage.tsx`, `src/components/PoliticaSpedizione/PoliticaSpedizionePage.tsx`
- `src/components/Common/QuickViewModal.tsx`, `src/components/Common/CartSidebarModal/*`
- `src/components/Cart/CartPage.tsx`
- `src/components/ProductDetails/ProductDetails.tsx`, `BlackFridayOffer.tsx`
- Header / nav, product cards, filters, account pages (check these too)

## Phases

### Phase 1: i18n foundation + English
- [x] Add an i18n library (`use-intl`) and a `[locale]` route segment, with `it` as the default and no prefix.
- [x] Set `<html lang>` per locale.
- [x] Add a language switcher in the header/footer.
- [x] Add `alternates.languages` (hreflang `it`, `en`, `x-default`) to every page's metadata.
- [x] Add hreflang alternates to the sitemap.
- [x] Decide on EN URL slugs for static pages (e.g. `/en/about`, `/en/shipping-policy`, `/en/returns`), or keep the Italian slugs under `/en/` for simplicity.

### Phase 2: static UI text
- [ ] Move all hard-coded strings into `messages/it.json` and `messages/en.json`.
- [x] Translate the static pages: FAQ, shipping, returns, privacy, GDPR, about, contact.
- [x] Translate the exit-intent popup, cart sidebar, free-shirt progress message and Black Friday banners.

### Phase 3: database content
- [ ] Add translation storage, either a `ProductTranslation` / `CategoryTranslation` table (locale, title, description, slug?) or JSON columns. A translation table is recommended so ES/FR plug in the same way.
- [ ] Write a script that machine-translates all products/categories. Manually review the best sellers.
- [ ] Generate localized SEO titles/meta in `productSeo.ts` / `categorySeo.ts`.
- [x] Translate the most important blog posts, or exclude the blog from `/en/` at first.

### Phase 4: search + emails
- [ ] Create one Algolia index per locale (`products_it`, `products_en`) and update the reindex script.
- [ ] Send order emails in the language the order was placed in (store the locale on `Order`).

### Phase 5: checkout ⚠️ PROTECTED
- Checkout changes need **explicit approval** (see `AGENTS.md`).
- [x] Checkout UI labels translated; `/en/checkout` added (noindex). API error messages follow the page language (approved 2026-12-18).
- [x] English checkouts redirect to `{SHOPIFY_STORE_URL}/en/cart/...` so Shopify's own checkout is in English (approved and browser-tested 2026-12-21; email prefill works). Italian redirect URL is unchanged.
- [ ] Store the order locale (needs a Prisma column; do it with Phase 4 emails, with new approval).

### Phase 6: Spanish + French
- [ ] Add `es` and `fr` message files and DB translations.
- [ ] Extend hreflang, the sitemap and Algolia indexes.

## Business checks before launching EU ads
- [ ] Shipping times and costs to ES, FR, DE, NL, CZ, and update the shipping policy page.
- [ ] Payment methods common in each country are enabled.
- [ ] Returns policy covers EU-wide orders.
- [ ] GA4: segment conversions by country and language.
- [ ] Search Console: check country/query data (the GSC MCP connection timed out on 2026-11-25; reconnect it or use OpenSEO).

## Done when
- `/en/` pages are indexable, have correct hreflang, and appear in the sitemap.
- No Italian text is visible on an English page from home to order confirmation.
- Italian URLs and rankings are unchanged.
