# Action Plan — 2tskitsofficial.com (2026-11-16)

## Phase 1: This week (quick wins, under 1 hour each)
1. Rewrite `public/llms.txt`: remove "Ufficiali e Repliche" and "express", and match the shipping and returns policy.
2. `ProductDetails.tsx:341`: change "Reso gratuito entro 15 gg" to the real policy (14 days, return shipping paid by the customer).
3. `ProductDetails.tsx:325`: make the "10 000" figure match the "5000" used elsewhere (pick one number site-wide).
4. `sitemap.ts`: add `export const revalidate = 3600`, remove `/products`, use fixed `lastmod` dates for static pages, and leave out categories with fewer than 3 products.
5. Add `noindex` to, or delete, the `adidas-crazyfast`, `asics`, `kids` and `player-version` categories, and merge `training-short-juventus-2` into `training-short-juventus` with a 301.
6. Rename `public/2tskits logo.avif` to `2tskits-logo.png` and update `OrganizationSchema`.

## Phase 2: Weeks 2–3 (high impact)
7. Crawlable pagination on `/categories/[slug]`, `/squadre/[club]` and `/shop`: server-render `?page=N` with `<a href>` links, and keep infinite scroll for users. This fixes internal linking for about 1,400 products and cuts the 0.5–1.9 MB HTML payloads.
8. Mobile LCP: load the Meta Pixel and PostHog after idle or interaction, investigate the 105 KB `816c…` chunk, and check that the hero image is `priority`.
9. Allow the Conversions API gateway domains in the CSP `connect-src` (in `next.config.js`).

## Phase 3: Month 2 (content and authority)
10. Write unique Italian descriptions (80–150 words) for the top 50 products, and translate English product names and titles.
11. Add an H2 above product grids, and shorten the blog title suffix to " | 2TSKits".
12. Write 2 or more blog posts a month targeting "maglia [squadra] 2026/27" queries, each linking to the matching `/squadre/*` page.
13. Add short FAQ blocks to the top category and team pages.

## Phase 4: Ongoing
14. Re-check Search Console indexation and the sitemap monthly, and run the OpenSEO rank tracker monthly (tracker `d255d771…`).
15. Re-run this audit after Phase 2 to confirm that LCP and internal linking improved.
