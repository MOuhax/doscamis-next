# 2TSKits — Full SEO Audit

**Site:** https://2tskitsofficial.com · **Date:** 11 October 2026 · **Market:** Italy (it-IT)
**Business type:** E-commerce, football kits (Next.js on Vercel, ~1,440 product URLs)
**Previous audit:** 19 Sep 2026, scored 78/100 (`archive-2026-09-19/`). That score did not include Search Console index data, so the two scores can't be compared directly.

## Method and data sources

| Source | Coverage |
|---|---|
| HTTP crawl | 254 URLs: every non-product sitemap URL (84) plus a random sample of 170 of the 1,439 product URLs. All returned 200. |
| Sitemap | `/sitemap.xml`: 1,522 URLs, single urlset, no errors |
| Google Search Console | Last 28 days of performance, sitemaps, URL Inspection on 38 URLs |
| Lighthouse 12 (local, mobile) | Homepage, `/shop`, one product page. The PageSpeed API daily quota was used up, so these are **lab numbers only, with no CrUX field data**. |
| Source code | Read-only checks of `next.config.js`, `CategorySchema.tsx`, `ProductDetails.tsx`, `blog.ts`, `public/llms.txt` |

---

## Executive summary

### SEO Health Score: **67 / 100**

| Category | Score | Weight | Weighted |
|---|---|---|---|
| Technical SEO | 68 | 22% | 15.0 |
| Content Quality | 55 | 23% | 12.7 |
| On-Page SEO | 78 | 20% | 15.6 |
| Schema / Structured Data | 82 | 10% | 8.2 |
| Performance (CWV, lab) | 55 | 10% | 5.5 |
| AI Search Readiness | 65 | 10% | 6.5 |
| Images | 75 | 5% | 3.8 |
| **Total** | | | **67** |

**Overall:** the on-page basics are now solid. Every crawled page has one H1, a unique title, a meta description, a self-canonical and full Product schema. The site's problem is **getting indexed and earning trust after the hack**. In the sample, about 16 of 38 legitimate URLs are indexed. Organic traffic is almost all brand searches ("2tskits", "2 the street kits"). Product pages carry no unique text.

### Top 5 critical / high issues
1. **Five spam sitemaps from the hack are still registered in GSC.** They are `/PDW/`, `/Rjo/`, `/2i5/`, `/uzU/` and `/uJ5/peri_index.xml`, and together list over 1.5 million URLs. The paths now return 410, but the sitemaps are still listed, and spam queries (vape, Glock magazines, EAN codes) still bring impressions.
2. **Low index coverage of real pages.** Only 3 of 12 sampled products are indexed; the rest are "Discovered/Crawled – currently not indexed" or unknown to Google. 0 of 5 blog posts are indexed.
3. **Product pages are thin and templated.** The visible text is about 480 words of identical shipping, returns and payment boilerplate. The only product-specific text is a one-line template (e.g. "Maglia Inter Home 2025/26 a €34.99… Taglie S-XXL…").
4. **Trust claims contradict each other** across the site and the schema. Customer count is "+5000" on the homepage but "Oltre 10 000" on product pages. Returns are "Reso gratuito entro 15 gg" in one block and "14 giorni, spedizione di reso a tuo carico" in another, and the schema says `ReturnFeesCustomerResponsibility`. Shipping is "Consegna standard gratuita" next to "Spedizione express 6–10 giorni". Merchant Center treats this kind of mismatch as misrepresentation risk.
5. **`public/llms.txt` still says "Kit Calcio Ufficiali e Repliche"**, in both the title and the body. This breaks the no-replica/no-"ufficiali" wording rule that the rest of the site now follows.

### Top 5 quick wins
1. Remove the 5 spam sitemaps in GSC (Sitemaps → ⋮ → Remove). Takes 5 minutes.
2. Rewrite `public/llms.txt` with neutral wording and the correct policies (14-day returns, real customer count). Takes 15 minutes.
3. Fix 5 broken blog links: `/categories/{napoli,milan,inter,juventus,roma}` return 404. Point them to `/squadre/…` (`src/lib/blog.ts:174-177`).
4. Make the customer count and the returns wording the same everywhere, and match the schema.
5. Add a default `og:image` in the root layout. Every page except product pages currently has none.

---

## 1. Technical SEO — 68/100

**What works**
- HTTPS everywhere. HTTP and `www` both 308-redirect to the apex domain. HSTS uses preload, plus a full set of security headers (CSP, XFO, nosniff, Referrer-Policy, Permissions-Policy).
- `robots.txt` is clean: it blocks `/admin`, `/api`, `/cart`, `/checkout` and `/order-received`, and points to the correct sitemap (the September double-slash bug is fixed).
- All 254 crawled URLs return 200 with a self-referencing canonical. No noindex, no redirect chains. `/products` 308-redirects to `/shop` and is canonicalised to it.
- The hack cleanup works: `/?j=…`, `/?b=…`, `/?s=…`, `/?n=…`, `/?z=…`, `/wp-*`, `/collections/*` and `/*/peri_index.xml` all return **410 + `X-Robots-Tag: noindex`**. Normal query strings such as `?utm_source=` still return 200 with a canonical to the root.
- The static pages are served from Vercel's cache (HIT/STALE). TTFB averages 0.3–0.6 s.

**Findings**

| Severity | Finding | Evidence | Fix |
|---|---|---|---|
| Critical | Spam sitemaps still registered in GSC | 5 `peri_index.xml` sitemaps with 97k–1.06M URLs each, last fetched 16–18 Sep | Remove them in GSC. Also check **Security issues** and **Manual actions** in the GSC UI; the API can't read either. |
| High | Low indexation of legitimate URLs | URL Inspection: products 3/12 indexed, blog 0/5, `/squadre/*` 0/7 (the team hubs only launched 10 Oct, so that is expected). Category pages are mostly indexed. | Crawl demand is low after the spam. Rebuild it with unique content (§2), internal links from indexed category pages, and IndexNow/GSC submission for priority URLs. |
| High | Spam queries still earn impressions | In the last 7 days: "glock magazine rebuild kit", "popsicle vape", "kilim pouffe", etc. | This is decay from the spam URLs and should fade. Watch the weekly query list. For large groups, the GSC Removals tool with a URL prefix gives temporary cover. |
| Medium | Broken internal links | `/categories/inter`, `juventus`, `milan`, `napoli`, `roma` return 404. Linked from 2 blog posts (`src/lib/blog.ts:174-177`). | Change the links to `/squadre/<club>` |
| Medium | `/shop` HTML is 1.8 MB | 1,816 KB of HTML compared with ~140 KB for a product page, probably the whole catalogue serialised into the RSC payload | Paginate, or send only the fields needed for the first page of cards |
| Low | Breadcrumb level 2 points to a redirect | Product BreadcrumbList item "Prodotti" → `/products` (308 → `/shop`) | Point it at `/shop` |
| Low | Duplicate product | `training-short-juventus` and `training-short-juventus-2` have the same title, H1 and description | Merge them and 301 the `-2` URL |
| Low | CSP blocks Meta event endpoints | Console: `connect-src` blocks `*.ecs.us-east-1.on.aws/events` and `*.run.app/events`, called from `connect.facebook.net` | Tracking issue, not SEO. Allow the hosts or ignore them. |

## 2. Content Quality — 55/100

**What works:** the homepage has 865 words, the FAQ about 900 and Chi siamo about 480. The privacy, GDPR, shipping and returns pages are complete. Category and team hubs have 300–400 words each. There are 10 blog posts (610–1,000 words) covering buying-intent topics: size guide, player vs fan version, the season's kits.

| Severity | Finding | Evidence | Fix |
|---|---|---|---|
| High | Thin, templated product pages at scale | 1,439 products share an identical ~480-word body. The only unique text is the title plus a one-line template description. Google's verdict "Crawled – currently not indexed" (e.g. `25-26-barcellona-training-kit-grigio-rosa`) matches this pattern. | Write 60–120 unique words per product, starting with the top 100 sellers. Cover the design details (colours, pattern, collar, sponsor), the season, fit, fabric, the occasion, and a link to the club hub. A script can draft these from structured fields and a human can review them. |
| High | Contradictory trust claims | Customer count 5,000 vs 10,000. Returns "gratuito entro 15 gg" vs "14 giorni a tuo carico". Shipping "standard gratuita" and "express 6–10 gg" shown together; `llms.txt` says "express gratuita". | Choose one true figure and one policy. Put them in one config constant used by the UI, the schema and `llms.txt`. |
| Medium | Product naming conflicts with the wording rule | Catalogue names such as "ITALIA FIGC MAGLIA **AUTENTICA** GARA AWAY 2024-25" | Rename to neutral wording (e.g. "Maglia Italia Away 2024-25 Match") |
| Medium | Third-party brand collaborations named on the site | Categories "2TSKits x Corteiz / Stüssy / Hello Kitty" | Brand and trademark risk for Merchant Center and trust. Review whether to keep these names. |
| Medium | Weak E-E-A-T signals | No business details (company name, P.IVA, address) found on the contact/about pages. The contact email is on a different domain (`contact@2tskitsofficial.store`). Reviews are Instagram screenshots only. | Add legal entity details to the footer and Contact page (required for Italian e-commerce anyway). Use an email on the `.com` domain. Collect on-site reviews. |
| Low | Blog is not indexed yet | 0/5 sampled posts are indexed; the oldest is from 24 Sep | Link from category hubs to the relevant guides, and submit the posts in GSC |

## 3. On-Page SEO — 78/100

**What works:** `lang="it"` and `og:locale=it_IT`. Exactly one H1 on all 254 crawled pages. Titles are unique except the two cases noted below. Meta descriptions are present everywhere (93–163 chars). Navigation is rich, with sitewide links to the hubs (`/squadre/*`, `/categories/*`, `/blog`).

| Severity | Finding | Evidence | Fix |
|---|---|---|---|
| Medium | No `og:image` / `twitter:image` outside product pages | Missing on the homepage, shop, all 25 categories, 38 team hubs and 10 blog posts. Only products have one. | Default OG image in the root `metadata`, plus per-hub images and the blog cover image |
| Medium | Product H1/title lack keywords | H1 "Inter Home 25/26" does not contain "maglia". Title "Maglia Inter Home 2025/26 \| 2TSKits" is good, but the H1 should match it. | H1 = "Maglia Inter Home 2025/26" |
| Low | Blog titles too long | 8/10 are over 65 chars (max 81: `guida-taglie-maglie-calcio`) | Keep them to ≤60 chars before ` \| 2TSKits` |
| Low | Product descriptions are short and templated | Median ~105 chars, all with the same pattern | Covered by the content fix in §2 |
| Low | Category titles are short | e.g. "ASICS \| 2TSKits" (15 chars), "ADIDAS CRAZYFAST \| 2TSKits" | Add "Maglie/Scarpe … – Prezzi e Taglie" |

## 4. Schema / Structured Data — 82/100

**What works:** Organization and WebSite on every page. Product pages have Product with Offer, `priceValidUntil`, `availability`, `shippingDetails` (IT, €0, 6–9 days) and `hasMerchantReturnPolicy` (14 days), plus a BreadcrumbList. Category and team hubs have CollectionPage, a **URL-only ItemList** (verified live) and a BreadcrumbList. There is FAQPage on `/faq`, Article on blog posts, and AboutPage/ContactPage.

| Severity | Finding | Evidence | Fix |
|---|---|---|---|
| Info | GSC still shows Merchant-listing warnings on category pages | Last crawled 19 Sep, before the switch to a URL-only ItemList | No action needed. Clears on recrawl. |
| Medium | `shippingDetails.transitTime` (6–9) ≠ visible copy (6–10 working days) | Product page | Match the schema to the visible copy |
| Medium | Brand = "2TSKits" for club kits | Product `brand` | Acceptable under the wording rule. Don't add `gtin` or club brands. |
| Low | No `aggregateRating`/`review` | GSC warnings on every product | Add only once real on-site reviews exist. Don't mark up the Instagram screenshots or the hard-coded ★★★★★. |
| Low | Missing `og:image` and logo `ImageObject` dimensions | Organization schema | Optional |

## 5. Performance — 55/100 (lab only, mobile, Lighthouse 12)

| Page | Perf | LCP | TBT | CLS | Weight |
|---|---|---|---|---|---|
| Home | 75 | **5.9 s** | 200 ms | 0 | 1.86 MB |
| Product | 67 | **8.1 s** | 150 ms | 0 | 1.60 MB |
| Shop | 64 | **7.1 s** | 390 ms | 0 | 1.66 MB |

- **Product LCP: 2.7 s of element render delay.** The image arrives quickly (load delay plus duration is about 340 ms) but is painted late. The main image is inside a client-side Swiper (`ProductDetails.tsx:250-270`), so it waits for hydration. Fix: render the first image as a plain server `<Image priority>` and mount Swiper on top after hydration.
- **Shop LCP image is `loading="lazy"`.** The first row of product cards should be `priority`/eager.
- **Footer Instagram images (`/instagram/footer*.webp`) are served at full size into 116×145 slots.** This wastes about 458 KB on every page. Use `next/image` with `sizes`.
- About 128 KB of unused JS per page. Third-party code (Meta Pixel, GA) blocks the main thread for 200–310 ms.
- CLS is 0 everywhere, which is excellent.
- Field data (CrUX) isn't available yet: the PSI quota was used up, and the domain is new. Re-run it once the quota resets.

## 6. Images — 75/100
- 0 images missing `alt`. The empty `alt=""` are decorative or duplicate card images, which is fine.
- Images are served through `next/image` from Cloudinary, mostly lazy-loaded below the fold.
- The homepage banner is requested at `w=3840`. Check that `sizes` is set so mobile gets about 828 px.
- Footer Instagram grid images are oversized (see §5).

## 7. AI Search Readiness — 65/100
- `llms.txt` exists but uses forbidden wording ("Ufficiali e Repliche") and contradicts the site ("express gratuita").
- `robots.txt` allows GPTBot, ClaudeBot, PerplexityBot and Googlebot. It blocks Google-Extended (Gemini training; this **does not** affect AI Overviews), CCBot, Bytespider, Amazonbot, Diffbot and Omgilibot. That is reasonable.
- Citable content: the FAQ, the size guide and "player vs fan version" are good passage-level answers, but none of the blog is indexed yet.
- Brand entity is weak: no Wikipedia/Wikidata, and `sameAs` lists only Instagram and TikTok. Brand searches already resolve well (positions 2–4).

---

## Search Console snapshot (13 Sep – 11 Oct 2026)
- 1,231 clicks, 114k impressions, CTR 1.1%, average position 14.2. **Most of these impressions came from the spam URLs.** Impressions fell from about 7,000/day to about 200/day after 29 Sep as the spam was de-indexed. **The real baseline is about 10 clicks and 200 impressions per day, almost all from brand searches.**
- Top real queries: "2thestreet kits", "2kits", "2tskits", "2 street kits" (positions 2–4). Non-brand queries with impressions ("kit da calcio la liga", "kit training", "italia kit") rank at positions 34–56 with no clicks.
