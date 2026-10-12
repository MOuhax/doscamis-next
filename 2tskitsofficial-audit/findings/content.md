# 2. Content Quality — 55/100

**What works:** the homepage has 865 words, the FAQ about 900 and Chi siamo about 480. The privacy, GDPR, shipping and returns pages are complete. Category and team hubs have 300–400 words each. There are 10 blog posts (610–1,000 words) covering buying-intent topics: size guide, player vs fan version, the season's kits.

| Severity | Finding | Evidence | Fix |
|---|---|---|---|
| High | Thin, templated product pages at scale | 1,439 products share an identical ~480-word body. The only unique text is the title plus a one-line template description. Google's verdict "Crawled – currently not indexed" (e.g. `25-26-barcellona-training-kit-grigio-rosa`) matches this pattern. | Write 60–120 unique words per product, starting with the top 100 sellers. Cover the design details (colours, pattern, collar, sponsor), the season, fit, fabric, the occasion, and a link to the club hub. A script can draft these from structured fields and a human can review them. |
| High | Contradictory trust claims | Customer count 5,000 vs 10,000. Returns "gratuito entro 15 gg" vs "14 giorni a tuo carico". Shipping "standard gratuita" and "express 6–10 gg" shown together; `llms.txt` says "express gratuita". | Choose one true figure and one policy. Put them in one config constant used by the UI, the schema and `llms.txt`. |
| Medium | Product naming conflicts with the wording rule | Catalogue names such as "ITALIA FIGC MAGLIA **AUTENTICA** GARA AWAY 2024-25" | Rename to neutral wording (e.g. "Maglia Italia Away 2024-25 Match") |
| Medium | Third-party brand collaborations named on the site | Categories "2TSKits x Corteiz / Stüssy / Hello Kitty" | Brand and trademark risk for Merchant Center and trust. Review whether to keep these names. |
| Medium | Weak E-E-A-T signals | No business details (company name, P.IVA, address) found on the contact/about pages. The contact email is on a different domain (`contact@2tskitsofficial.store`). Reviews are Instagram screenshots only. | Add legal entity details to the footer and Contact page (required for Italian e-commerce anyway). Use an email on the `.com` domain. Collect on-site reviews. |
| Low | Blog is not indexed yet | 0/5 sampled posts are indexed; the oldest is from 24 Sep | Link from category hubs to the relevant guides, and submit the posts in GSC |
