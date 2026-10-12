# 2TSKits — SEO Action Plan (11 Oct 2026)

Score: **67/100**. Details are in `FULL-AUDIT-REPORT.md`.
None of these items touch checkout. Anything that changes cart, checkout or Shopify behaviour needs separate approval under AGENTS.md.

## Critical — this week
| # | Action | Where | Effort |
|---|---|---|---|
| 1 | Remove the 5 spam sitemaps (`/PDW/`, `/Rjo/`, `/2i5/`, `/uzU/`, `/uJ5/peri_index.xml`) | GSC → Sitemaps | 5 min |
| 2 | Check **Security issues** and **Manual actions** in GSC; if either is flagged, request a review | GSC UI | 10 min |
| 3 | Rewrite `public/llms.txt` in neutral wording (no "ufficiali"/"repliche") and correct the policies | `public/llms.txt` | 15 min |

## High — within 1–2 weeks
| # | Action | Where | Effort |
|---|---|---|---|
| 4 | One source of truth for trust claims: customer count, returns (14 days, return shipping paid by the customer, or whichever is actually true), shipping times. Use it in the UI, the Product schema (`transitTime`) and `llms.txt`. | Product page trust blocks, homepage, schema | 2 h |
| 5 | Unique product copy (60–120 words) for the top 100 products, then roll out to the rest | DB product descriptions | 1–2 days for the first 100 |
| 6 | Fix product LCP: render the first gallery image server-side before Swiper hydrates | `src/components/ProductDetails/ProductDetails.tsx:250` | 2 h |
| 7 | Shop: make the first row of cards eager/`priority`, and cut the 1.8 MB HTML payload | `src/components/Shop` | 3 h |
| 8 | Fix the 5 broken blog links `/categories/<club>` → `/squadre/<club>` | `src/lib/blog.ts:174-177` | 5 min |
| 9 | Submit priority URLs (team hubs, top products, blog) via GSC URL Inspection plus IndexNow (the key file already exists) | GSC / IndexNow | 30 min |

## Medium — within 1 month
| # | Action | Effort |
|---|---|---|
| 10 | Default `og:image` + `twitter:image` in the root layout; blog cover and hub images per page | 1 h |
| 11 | Product H1 = full title ("Maglia Inter Home 2025/26") | 15 min |
| 12 | Resize the footer Instagram images (`next/image` + `sizes`), saving ~458 KB on every page | 30 min |
| 13 | Add legal business details (company name, P.IVA, address) to the footer/Contact; use an email on the `.com` domain | 30 min |
| 14 | Rename catalogue items containing "AUTENTICA"; review the "2TSKits x Corteiz/Stüssy/Hello Kitty" naming | 1 h |
| 15 | Link from category/team hubs to the relevant blog guides (size guide, player vs fan) | 1 h |

## Low — backlog
- Merge `training-short-juventus-2` into `training-short-juventus` (301)
- Breadcrumb "Prodotti" → `/shop` instead of `/products`
- Shorten blog titles to ≤60 characters; expand very short category titles (ASICS, ADIDAS CRAZYFAST)
- Collect real on-site reviews, then add `aggregateRating`
- Re-run PageSpeed/CrUX when the quota resets; set a drift baseline for the next audit

## Monitoring
- Weekly GSC check: spam queries in the query list should drop to zero, and the "Indexed" count for `/products/` should rise
- Monthly rank tracker run (OpenSEO, about 600 credits)
