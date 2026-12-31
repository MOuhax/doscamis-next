# DosCamis storefront languages

The DosCamis storefront uses Spanish for Spain at the root and English under `/en`. Prices stay in euros. The header and footer link to the equivalent page in the other language. The blog has nine Spanish articles and retains its existing URLs. The Europe campaign and order confirmation have both Spanish and English pages.

Read `AGENTS.md` before making changes. `CLAUDE.md` points there. The inherited `docs/multi-language-plan.md` describes the Italian store and its prior approvals. Its proposed `/es` prefix and checkout approvals do not apply to DosCamis.

## Where translations live

| Files | Purpose |
| --- | --- |
| `src/i18n/routes.ts` | Public languages, URL prefixes and search engine alternates. Spanish is the default. |
| `src/i18n/messages.ts` and `src/i18n/messages/` | Matching Spanish and English dictionaries with 360 client strings, 315 server strings and 55 FAQ strings per language. |
| `src/i18n/navigation.ts` | Visible names for existing route segments. |
| `src/i18n/catalogue.ts` and `messages/catalogue.es.json` | Display names for products, teams, colours and kit types. Reviewed overrides take precedence over phrase rules. |
| `src/lib/productSeo.ts`, `categorySeo.ts` and `teamSeo.ts` | Local Spanish titles and descriptions for catalogue pages. |
| `src/i18n/LanguageSwitch.tsx` and `transfer.ts` | Language selection and transfer of query strings, anchors, listing filters and temporary product drafts. |
| `src/app/(site)` and `src/app/[locale]` | Spanish and English pages. Keep both paths in sync for new bilingual content. |
| `src/lib/blog.ts` | Spanish articles. The blog has no English routes. |
| `src/lib/constants.ts` | DosCamis Instagram and TikTok profile links and display handle for both languages. |

The DosCamis database stores Spanish product and category titles and descriptions. Keep IDs, slugs, category assignments, inventory and customer personalisation unchanged. The source names in `src/i18n/messages/catalogue.source.json` support the English storefront and existing club, pairing and patch rules. When several imports share one Spanish name, they share a lookup entry. Product identity still comes from the ID or slug. Add new title pairs there when importing translated stock. The original supplier translation rules still apply to untranslated names.

The Spanish homepage and shop share the collection and team priorities in `src/utils/shopCollections.ts`. The featured grid gives preference to available Spanish shirts for the current season. The English shop retains the sales ranking. Both languages use `@doscamis` on Instagram and TikTok, the existing WhatsApp number and the existing support email.

`/categories/espana` and `/en/categories/espana` collect Spain national team products from their existing categories, including children's kits. The shop shortcut uses `?category=espana`. Both views use the same membership rule and adult and children's filters. There is no database category to maintain. Search also includes active player variants hidden from collection grids.

## Protected routes

The root checkout uses Spanish and /en/checkout uses English. Each page uses its storefront language for copy, prices and validation messages. The admin retains its existing locale. The Shopify-hosted payment page, variant map and destination URLs are managed separately. Obtain explicit approval before further checkout changes.

## Offline verification

- `node scripts/check-storefront-locales.mjs --offline` checks nested dictionary keys and plurals.
- `npm run catalog:check-shop` checks language routing, catalogue examples, navigation, filtering and merchandising.
- `npm run catalog:check-product` checks sizes, patches, bundles, totals and recommendations.
- `./node_modules/.bin/tsc --noEmit --incremental false` checks TypeScript.

## DosCamis product search

Spanish uses `doscamis_products_es` and English uses `doscamis_products_en`. The client and server accept only those exact names for their respective languages. Both indexes include all active products. The grid visibility tag leaves personalized shirts available through search.

For a DosCamis deployment, set the four public build variables from the DosCamis environment before building. These are `NEXT_PUBLIC_ALGOLIA_PROJECT_ID`, `NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY`, `NEXT_PUBLIC_ALGOLIA_INDEX` and `NEXT_PUBLIC_ALGOLIA_INDEX_EN`. The public credential is restricted to the two search indexes. Keep `DOSCAMIS_ALGOLIA_WRITE_API_KEY` server-only. Its scope also allows the temporary DosCamis indexes used for atomic replacements. These are secured keys derived from the existing application keys and depend on their parents remaining valid.

The indexing CLI reads the dedicated catalog URL from `.env.doscamis.local` or the process environment. It uses the Spanish catalog for both languages. Existing admin sync requires `DATABASE_URL` to match `DOSCAMIS_CATALOG_URL` and stops if that check fails. This prevents publishing changes from an inherited database connection. The search setup leaves the app's database and checkout settings unchanged.

Run the read-only checks with `./node_modules/.bin/ts-node --transpile-only --compiler-options '{"module":"CommonJS","moduleResolution":"node"}' scripts/check-doscamis-search.ts`. Append `--live` to verify both indexes using the public credential with search analytics disabled.

The implementation review also rendered 20 page pairs with local sample data, checked the nine Spanish articles and inspected the Spanish homepage and campaign at mobile widths. These checks do not cover all live product names or live search results. No production build or deployment was performed.

## Before launch

- Verify the DosCamis domain, analytics destinations and support mailbox. Confirm that both social accounts are live. Original review attribution and collaboration names were retained.
- Verify Spain delivery terms, returns and promotions against the actual service. The storefront translates inherited claims. Italy-specific shipping, returns and address fields were removed from structured data.
- Check new imports in Spanish and English and verify their search results after publication.
- Email templates and background jobs remain outside this translation. Do not enable recovery jobs against the shared database.
