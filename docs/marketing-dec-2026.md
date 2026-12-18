# Marketing plan: Christmas, New Year and Saldi (1 Dec 2026 → 10 Jan 2027)

Written 30 Nov 2026. This file is the running log for December. Update it after every send or ad change.
Email setup and lists are in `docs/email-marketing.md`. Ad creative rules and the test log are in
`~/Desktop/2tskits Studio/docs/` (`ads-plan.md`, `compliance.md`, `test-log.md`).

## The constraint that shapes everything: delivery time
The site promises **6–10 working days**, plus **4–6 more for personalised shirts** (up to 16 working days).
Counting back from Thu 24 Dec, with Tue 8 Dec (Immacolata) as a holiday:

| Order type | Safe cutoff for Christmas | Optimistic cutoff |
|---|---|---|
| Personalised (name/number) | **Fri 4 Dec** | ~Mon 7 Dec |
| Not personalised | **Thu 10 Dec** | ~Mon 14 Dec |

78% of shirts get personalised, so for most buyers **the Christmas window closes this week.** If we promise
"in time for Christmas" and the shirts arrive on the 28th, we get chargebacks and bad reviews in January.
Plan: push Christmas hard until the cutoffs, then switch the message to **Befana (6 Jan)** and **gift card**.

## Offer ladder (no repeat of Black Friday prices)
Don't extend 7-for-4 / 17,14 €. People learn to wait for discounts, and in Italy any "-X%" shown in December
must be measured against the **lowest price of the last 30 days** (Omnibus rule, Codice del Consumo art. 17-bis),
and that's the Black Friday price. Multi-buy offers ("prendi 3 paghi 2") and free extras avoid that problem.

| Phase | Dates | Offer | Main message |
|---|---|---|---|
| 1. Natale (personalised) | Tue 1 → Fri 4 Dec | 3x2 + free name & number + free shipping | "Il regalo per chi ama il calcio. Con il suo nome." Cutoff countdown |
| 2. Natale (plain shirts) | Sat 5 → Thu 10 Dec | 3x2 + free shipping. Personalised = "arriva per la Befana" | Last days to get it by Christmas |
| 3. Befana | Fri 11 → Wed 23 Dec | 3x2 + free name & number | "Arriva per la Befana", plus gift card if available |
| 4. Last-minute | Thu 24 → Sat 26 Dec | Digital gift card (needs setup, see open questions) | "Regalo dell'ultimo minuto: arriva in un secondo" |
| 5. Saldi / New Year | Sun 27 Dec → Sun 10 Jan | 3x2 + a small New Year code for past buyers only (e.g. `ANNO2027` -10%) | "Spendi i soldi di Natale sulla maglia che volevi davvero" |

Saldi invernali in most regions start on Sat 2 or Mon 4 Jan 2027. Check the region's date before using the word "saldi".

## Email (Resend, ~9,000 verified buyers + ~1,400 Shopify contacts)
**Consent:** past buyers can get offers on similar products (soft opt-in, Privacy Code art. 130(4)) as long as
every email has a working unsubscribe link. **Don't email the 1,722 WordPress non-buyers.**

**Deliverability first:** the sending domain (`.store`) is new and batch 1 bounced at 3.4%. WP batches 03–08 have
never received anything from us:
- Send them in order (03 → 08), **one or two batches a day**. Check bounces and complaints before each next batch.
  Stop if bounces go over 3% or complaints over 0.1%.
- After each campaign, mark **engaged** (opened or clicked in the last 30 days). Send the extra emails only to
  engaged contacts. Send to the full list only for the 3 big emails (★).
- Keep links and images on `.store` / the Shopify CDN until `.com` is off Spamhaus.

| # | Date | Audience | Subject (draft) | Content |
|---|---|---|---|---|
| ★E1 | Tue 1 Dec | All (warm-up batches in waves) | `Il regalo di Natale per chi ama il calcio 🎁` | 3x2 + free personalisation, "ordina entro venerdì 4 per averla a Natale" |
| E2 | Thu 3 Dec | Engaged | `Ultimi 2 giorni per averla con il nome entro Natale` | Personalisation, real names people choose, countdown |
| E3 | Mon 7 Dec | Engaged + not opened E1 | `Idee regalo da 29,99 €` | Gift guide by budget: 1 shirt / 3 shirts / retro |
| ★E4 | Wed 9 Dec | All | `Ultima chiamata per Natale 🎄` | Plain shirts by the 10th. Personalised ones arrive for the Befana |
| E5 | Tue 15 Dec | Engaged | `Arriva per la Befana (con il suo nome)` | Befana angle |
| E6 | Wed 23 Dec | Engaged | `Regalo all'ultimo minuto? Ci pensiamo noi` | Gift card (only if set up) |
| ★E7 | Mon 28 Dec | All | `I soldi di Natale hanno trovato casa ⚽` | New Year code for past buyers, new kits |
| E8 | Sat 2 Jan | Engaged | `Saldi: la maglia che volevi davvero` | Saldi / 3x2 |
| E9 | Wed 6 Jan | Engaged | `Ultimo giorno: …` | End of the New Year code |

Preview text, banner and HTML come later, one email at a time, same format as `docs/emails/black-friday-email-2.html`.
UTM: `utm_source=email&utm_medium=email&utm_campaign=xmas26_eN`.

## Meta ads (Facebook + Instagram)
**Before spending more:** the open items in Step 0 of `ads-plan.md` still apply. Only 16% of Meta checkouts get paid,
`utm_content` must be the ad name, and traffic shouldn't land on the homepage.

**Structure (Italy):**
| Campaign | Budget/day (start) | Audience | Creatives |
|---|---|---|---|
| A. Prospecting (Advantage+ Sales) | €40 | Broad Italy, 18–55, exclude buyers of the last 30 days | Concept 1 "Regalo di Natale" ×3–4 + personalisation demo ×2 |
| B. Retargeting | €15 | Site visitors 30d, add-to-cart 14d, IG/FB engagers 60d | Offer + deadline: "ordina entro il 4/10 dicembre" → later Befana/Saldi |
| C. Past customers (optional) | €10 | Customer-list upload (your call on consent) | "La nuova maglia della tua squadra, con il tuo nome" |

**Rules:**
- Switch the BF ads off tonight (30 Nov, 23:59).
- Judge on **paid Shopify orders by `utm_content`**, not on Meta "Purchase".
- After about 3 days per ad: kill if spend > 2× target CPA with 0 paid orders. Scale winners by +20% every 3 days, not in big jumps.
- **Swap the deadline creatives on 4 Dec, 10 Dec, 24 Dec and 27 Dec.** A stale "arriva per Natale" ad is a refund risk.
- Every ad goes through `compliance.md` first. Repeated rejections can restrict the ad account, and that risk is bigger than any one campaign.

## TikTok
- **The TikTok Pixel isn't on the site yet** (only Meta). Without it, TikTok can't optimise for purchases. Install it
  plus Events API first. This is a site code change: page view / view content / add to cart, not checkout.
- Start with one Web Conversions campaign, €20–30/day (TikTok needs ~€20/day per ad group), broad Italy 18–34.
- Creatives: native and talking-to-camera (creator + name-print demo, unboxing 3 shirts). TikTok punishes polished ads.
  Use only Commercial Music Library or ElevenLabs music, and tick the AIGC label when there's an AI voiceover.
- Organic: post 1 video a day from the same footage. Boost the ones that work as **Spark Ads**. Cheapest test there is.

## Budget (example, adjust to margin)
~€85–95/day total in Dec (Meta €55–65, TikTok €20–30) ≈ €2,700/month. Target CPA depends on margin per order,
not on revenue. AOV in Dec–Jan was €96–97 on the old shop.

## Open questions for the owner
1. **Real delivery time today:** 6–10 working days, or faster? This sets every cutoff above.
2. **Gift card:** Shopify gift cards would rescue 11–26 Dec. Setting them up touches cart/checkout, so it needs
   approval (AGENTS.md checkout gate).
3. **Margin per order:** needed to set the target CPA and the budget.
4. Are WP batches 03–08 still unsent? (BF email 2 was planned for them.)
5. Customer-list upload to Meta (campaign C): OK with your privacy policy?

## Log
| Date | What | Result |
|---|---|---|
| 30 Nov 2026 | Plan written | — |
| 1 Dec 2026 | 10 Natale phase-1 video variants rendered (`xmas26-tramonto/-tre-motivi/-personalizza`, Studio exports). Site still shows BF banner/tiers: flagged to owner | ready, not launched |
| 2 Dec 2026 | **Black Friday extended once, to Mon 7 Dec 23:59** (all 3 tiers). Site: countdown, "prorogato" bar/banner/popup/PDP, Christmas cutoff note. Christmas phase 1 (3x2 + free name & number) now starts Tue 8 Dec. Found Shopify only applied 3x2 on 5/7-shirt orders (4 customers overcharged €29.99): owner fixing Shopify discount + refunds | site committed, owner deploys |
| 2 Dec 2026 | Competitor check (FB Ad Library, copycat "2tskits sp" → 2tskits.net): top ads are creator-pair 3x2 videos made from our old footage. Rendered 5 BF-prorogato variants (`bf26p-*`, off Mon 7 Dec 23:59) and 3 Natale fase-2 variants (`xmas26b-*`, run 8–10 Dec). Old `xmas26-*` ("entro ven 4/12") not to be launched: BF runs until the 7th | ready, not launched |
| 2 Dec 2026 | **Meta tracking fixed and live.** Server Purchase had been off since 12 Oct (flag never set); PageView coverage 11% (pixel's own SPA PageViews); AddToCart partly pixel-only. Ads since 1 Aug: $553 spent, 46 Meta checkouts → 5 paid (€324.80). Only purchase-optimised campaign ("Anas1 ads 2") made sales (~$25 each). Next: Shopify custom pixel minus PageView, test order, Dec campaigns on Purchase only. Judge coverage after 7 days | live |
| 10 Dec 2026 | **Saldi invernali live on the site** (owner's banner: 3x2 / 5x3 / 7x4 + free keychain, no end date). Home hero swapped; BF "prorogato" texts and the expired countdowns removed from top bar, home, exit popup, PDP, product badges, cart sidebar. Christmas note shows until 10 Dec 23:59, then nothing. Cart page + checkout still say "Black Friday" (checkout gate, waiting for approval) | site committed, owner deploys |
| 10 Dec 2026 | Owner decision: **keep the BF tiers (3x2 / 5x3 / 7x4 + keychain) until Thu 31 Dec 23:59**, then a new banner for January. Countdown back on top bar, home and exit popup, ending 31 Dec. Shopify automatic discount must run to the same date | site committed, owner deploys |

## Instagram stories, Speciale Natale (planned 15 Dec 2026)
Made in Canva (no AI credits left: built by editing designs, 1080×1920). One story per request.
No Christmas delivery promise, no "replica/ufficiali", no strikethrough prices.

| # | Post | Story | IG sticker | Status |
|---|---|---|---|---|
| 1 | Wed 16 Dec | Speciale Natale launch: 3x2 / 5x3 / 7x4, keychain, until 31 Dec | Link → /shop | **Done**: Canva design DAHd1XZfSCg ("2TSKits Speciale Natale – Hero Banner" copy) |
| 2 | Fri 18 Dec | Personalisation: "Con il suo nome e numero" (name/number print) | Link | **Done**: Canva design DAHd1Xqc4xc |
| 3 | Sun 20 Dec | "Quale maglia vuoi sotto l'albero?" by team | Poll / quiz | **Done** (18 Dec, made in code, blue Offerta d'inverno look from the Italian email banner): `~/Downloads/story-03-quale-maglia.jpg`. Poll sticker goes in the empty band at ~800–960 px |
| 4 | Tue 22 Dec | Keychain close-up: "Il regalo nel regalo" | Link | — |
| 5 | Sun 27 Dec | "I soldi di Natale hanno trovato casa ⚽" | Link | — |
| 6 | Wed 30 Dec | "Ultimi 2 giorni" | Countdown to 31 Dec 23:59 + link | — |
