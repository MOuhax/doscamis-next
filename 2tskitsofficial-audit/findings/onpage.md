# 3. On-Page SEO — 78/100

**What works:** `lang="it"` and `og:locale=it_IT`. Exactly one H1 on all 254 crawled pages. Titles are unique except the two cases noted below. Meta descriptions are present everywhere (93–163 chars). Navigation is rich, with sitewide links to the hubs (`/squadre/*`, `/categories/*`, `/blog`).

| Severity | Finding | Evidence | Fix |
|---|---|---|---|
| Medium | No `og:image` / `twitter:image` outside product pages | Missing on the homepage, shop, all 25 categories, 38 team hubs and 10 blog posts. Only products have one. | Default OG image in the root `metadata`, plus per-hub images and the blog cover image |
| Medium | Product H1/title lack keywords | H1 "Inter Home 25/26" does not contain "maglia". Title "Maglia Inter Home 2025/26 \| 2TSKits" is good, but the H1 should match it. | H1 = "Maglia Inter Home 2025/26" |
| Low | Blog titles too long | 8/10 are over 65 chars (max 81: `guida-taglie-maglie-calcio`) | Keep them to ≤60 chars before ` \| 2TSKits` |
| Low | Product descriptions are short and templated | Median ~105 chars, all with the same pattern | Covered by the content fix in §2 |
| Low | Category titles are short | e.g. "ASICS \| 2TSKits" (15 chars), "ADIDAS CRAZYFAST \| 2TSKits" | Add "Maglie/Scarpe … – Prezzi e Taglie" |
