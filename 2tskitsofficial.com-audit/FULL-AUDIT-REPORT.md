# SEO Audit — 2tskitsofficial.com

**Date:** 2026-11-16 · **Market:** Italy (it-IT) · **Business type:** E-commerce (football kits)
**Sources:** OpenSEO crawl (500 of 1,528 URLs, Lighthouse on 20 pages), manual checks of live HTML, robots.txt and sitemap.xml, and the codebase.

## SEO Health Score: 68 / 100

| Category | Weight | Score |
|---|---|---|
| Technical SEO | 22% | 72 |
| Content Quality | 23% | 55 |
| On-Page SEO | 20% | 78 |
| Schema / Structured Data | 10% | 85 |
| Performance (CWV) | 10% | 60 |
| AI Search Readiness | 10% | 55 |
| Images | 5% | 85 |

### What already works
- HTTPS with HSTS preload. `www` redirects to the apex domain with a 308. Real 404s are returned. The CSP and other security headers are in place.
- Every page checked has a unique canonical, `lang="it"`, a single H1, and Italian titles and descriptions with the main keyword first.
- Schema: Organization, WebSite and SearchAction run site-wide. Product pages have Offer, shipping details, MerchantReturnPolicy, BreadcrumbList and AggregateRating when reviews exist. Category pages have CollectionPage, ItemList and BreadcrumbList.
- TTFB is about 13 ms (ISR plus Vercel cache) and CLS is 0 on every page tested. Lighthouse SEO scores 100 on every page.
- The crawl found no broken links, redirect chains, missing titles or orphan pages, and no noindex mistakes.

---

## Critical / High findings

### 1. `llms.txt` still says "Kit Calcio Ufficiali e Repliche" (High)
`public/llms.txt` lines 1 and 6 use exactly the wording that was removed everywhere else on 2026-10-10. AI assistants read this file and may quote it. The same file also says "Spedizione express", while the site promises free standard shipping.
**Fix:** rewrite the file in neutral wording and make it match the actual shipping and returns policy.

### 2. Product pages contradict the returns policy and the social proof (High, trust and Merchant Center risk)
- `src/components/ProductDetails/ProductDetails.tsx:341` says **"Reso gratuito entro 15 gg"**. The same page, `/resi-e-rimborsi` and the Product schema all say **14 days, return shipping paid by the customer**.
- `ProductDetails.tsx:325` says **"Oltre 10 000 clienti"**. The homepage, footer, `/chi-siamo`, the meta description and `llms.txt` all say **5000**.

Google Merchant Center flags conflicting return terms as misrepresentation, and contradictions like these hurt the trust part of E-E-A-T.
**Fix:** align the badge with the real policy (for example "Reso entro 14 giorni") and use one customer number everywhere.

### 3. About 300 products per category are only reachable through the sitemap (High)
Category pages, team pages and `/shop` send the full product list to the browser but render only 12 links. The rest load on infinite scroll (`CategoryContent.tsx`), and Googlebot does not scroll. For example, `/categories/serie-a` has 318 products but only 12 crawlable links in its HTML (the ItemList schema also lists 12). The other ~1,400 product pages therefore get almost no internal link equity.
**Fix:** add crawlable pagination (`?page=2` with real `<a href>` links and self-referencing canonicals). Infinite scroll can stay as an enhancement for users.

### 4. The sitemap is frozen at build time (High)
The sitemap has `lastmod` 2026-10-13 for every static page (this is when it was built; the last deploy was Oct 13), and Vercel serves it from cache. `src/app/sitemap.ts` has no `revalidate`, so products added in the admin since then are missing until the next deploy.
**Fix:** add `export const revalidate = 3600` to `sitemap.ts`. Also use real dates instead of `new Date()` for static pages, because Google ignores a `lastmod` that is always "now".

### 5. Mobile LCP is 4–7 s (High)
Lighthouse mobile results: homepage 4.5 s (performance score 70), `/blog` 7.3 s, `/categories` 5.7 s, `/categories/asics` 7.0 s. The target is under 2.5 s. Main causes:
- 1.6 s of JS execution and 2.6 s of main-thread work. There is 219 KiB of unused JS, including a 105 KB chunk (`816c4affc10a27f2.js`) of which 92 KB goes unused.
- The Meta Pixel (`fbevents.js`, 100 KB) loads early.
- The RSC payload is very large: `/shop` HTML is **1.86 MB** and category pages are about 520 KB, because every product is serialized.

**Fix:** paginate on the server (this also fixes #3), load the Pixel and PostHog after interaction or idle (`strategy="lazyOnload"`), and audit the 816c chunk.

---

## Medium findings

### Technical
- **`/products` is in the sitemap at priority 0.9 but returns a 307 redirect to `/shop`.** Remove it from `sitemap.ts`, or make the redirect permanent (308).
- **Thin or empty category pages are indexable and in the sitemap:** `adidas-crazyfast` (0 products), `asics` (0), `kids` (1, duplicating `completini-bambino`), `player-version` (1). Add `noindex` to categories with fewer than about 3 products, or delete them. Avoid manufacturer brand names as category slugs.
- **Duplicate product:** `/products/training-short-juventus` and `training-short-juventus-2` have the same title and description. Deactivate one and 301-redirect it to the other.
- **The CSP blocks the Meta Conversions API gateway** (`conversionsapigateway.com` and a `run.app` endpoint show as CSP violations in the console). This is not an SEO issue, but it loses tracking data.

### Content
- **Product pages are template text.** Most products use the generated description ("Maglia X a €34.99 su 2TSKits…"). The schema even falls back to it because the stored text is under 80 characters. Of 1,439 product URLs, 173 have English slugs and many have English names ("Inter Milan 26/27 Authentic Third Jersey"). Write 80–150 words of unique Italian copy for the top 50 sellers, and translate names to Italian ("Maglia Inter Third 2026/27").
- **The blog has only 10 posts.** Grow the topic clusters around team pages (`/squadre/*`), such as "maglia [squadra] 2026/27", and cross-link posts to products.

### On-page
- **Heading levels skip (H1 → H3) on 60 listing pages.** Product cards use `<h3>` with no H2 above them (`src/components/Common/ProductItem.tsx`, `Shop/ShopContent.tsx`). Add an H2 such as "Tutti i prodotti", or change the cards to a `<p>` or H2.
- **46 titles are over 60 characters**, mostly blog posts because of the " | 2TSKits Blog" suffix. Shorten the suffix to " | 2TSKits". 3 blog meta descriptions are 161–163 characters.

### Schema
- **The logo URL contains a space** (`/2tskits logo.avif`). Rename the file to `2tskits-logo.png` (PNG is the safest format for the logo).
- The homepage `og:description` ("La casa delle maglie fatta da tifosi…") differs from the meta description. This is fine, but consider mentioning free shipping in it.

## Low
- 10 decorative images on the homepage have empty `alt=""`, which is fine. Product images have proper alt text.
- Color contrast fails on a few homepage review-card texts (accessibility 95–97).
- `Host:` in `robots.txt` is a Yandex-only directive. It does no harm.

## AI search readiness
- `robots.txt` blocks Google-Extended, CCBot, Bytespider, Amazonbot and others. GPTBot, PerplexityBot and ClaudeBot are allowed. Blocking Google-Extended does **not** affect Google Search or AI Overviews, so this is fine.
- `llms.txt` exists but needs rewriting (see #1).
- FAQ and policy pages are good material for AI answers. Add short Q&A blocks (sizing, shipping times, customization) to category and team pages.

## Not covered
- **Search Console data** (clicks, indexation, sitemap status): the GSC API calls did not return during the audit. Re-run them separately.
- **Field Core Web Vitals (CrUX):** the PageSpeed API daily quota was exhausted, so the numbers above are Lighthouse lab data.
- 1,028 URLs were not crawled because of the 500-page cap. The unchecked URLs are product pages that share one template, and a random sample of 210 sitemap URLs all returned 200.
- Backlinks were not analysed.
