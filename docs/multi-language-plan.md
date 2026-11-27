# Multi-language plan (EN → ES/FR)

Status: **planned — start after Black Friday 2026.**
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

## Current state (what has to change)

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
- [ ] Add an i18n library (recommended: `next-intl`, which works with the App Router) and a `[locale]` route segment, with `it` as the default and no prefix.
- [ ] Set `<html lang>` per locale.
- [ ] Add a language switcher in the header/footer.
- [ ] Add `alternates.languages` (hreflang `it`, `en`, `x-default`) to every page's metadata.
- [ ] Add hreflang alternates to the sitemap.
- [ ] Decide on EN URL slugs for static pages (e.g. `/en/about`, `/en/shipping-policy`, `/en/returns`), or keep the Italian slugs under `/en/` for simplicity.

### Phase 2: static UI text
- [ ] Move all hard-coded strings into `messages/it.json` and `messages/en.json`.
- [ ] Translate the static pages: FAQ, shipping, returns, privacy, GDPR, about, contact.
- [ ] Translate the exit-intent popup, cart sidebar, free-shirt progress message and Black Friday banners.

### Phase 3: database content
- [ ] Add translation storage, either a `ProductTranslation` / `CategoryTranslation` table (locale, title, description, slug?) or JSON columns. A translation table is recommended so ES/FR plug in the same way.
- [ ] Write a script that machine-translates all products/categories. Manually review the best sellers.
- [ ] Generate localized SEO titles/meta in `productSeo.ts` / `categorySeo.ts`.
- [ ] Translate the most important blog posts, or exclude the blog from `/en/` at first.

### Phase 4: search + emails
- [ ] Create one Algolia index per locale (`products_it`, `products_en`) and update the reindex script.
- [ ] Send order emails in the language the order was placed in (store the locale on `Order`).

### Phase 5: checkout ⚠️ PROTECTED
- Checkout changes need **explicit approval** (see `AGENTS.md`).
- Scope to propose: translate checkout UI labels, pass the locale to the payment provider/Shopify checkout, and store the order locale.
- Describe the exact change and get approval before editing anything.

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
