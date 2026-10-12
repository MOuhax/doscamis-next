# 1. Technical SEO — 68/100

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
