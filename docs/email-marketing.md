# Email marketing — Black Friday 2026

Long-term strategy (segments, cadence, automations, metrics): `docs/email-strategy.md`. December calendar: `docs/marketing-dec-2026.md`.

Running log of the email campaign work. Update this file after every send.

## Setup
- **Platform:** Resend Broadcasts (marketing), Pro Marketing plan paid 27 Nov 2026 with a second card
  (Resend/Stripe rejected the virtual card). Upgraded to 10,000 contacts on 27 Nov 2026.
- **Verification:** MillionVerifier, 10,000-credit pack bought 27 Nov 2026 (covers the WordPress batches).
  Brevo was considered as a fallback but its Shopify sync marks non-opted-in customers as unsubscribed — not used
  for marketing. `~/Downloads/brevo_test_import.csv` (3 contacts) was made for that test; can be deleted. Order/status emails go through Brevo — separate.
- **Sending domain:** `2tskitsofficial.store` (the Shopify `.store` domain, verified in Resend)
  - From actually used for all sends so far: `2tskits <send@2tskitsofficial.store>` — keep it the same for every batch
    (the earlier note said `offerte@mail.2tskitsofficial.store`; that was the plan, not what was used)
  - Reply-to: `info@2tskitsofficial.store` (Namecheap Private Email, real mailbox)
- **Why not `.com`:** `2tskitsofficial.com` is on Spamhaus (old WordPress hack). Spamhaus DBL checks every
  link/image in the email too, so email links and images point to `.store` where possible.
  Removal request for `.com` must be followed up — needed to use the main domain again.
- `.com` had no DMARC record (caused a Hotmail test bounce). Fix: TXT `_dmarc` = `v=DMARC1; p=none;`
- `.store` already has DMARC `p=none`.
- Personalisation: `{{{contact.first_name|a te}}}`

## Offer (ends Mon 30 Nov 2026)
Up to -40%: prendi 3 paghi 2 / 5 paghi 3 / 7 paghi 4 (17,14 € a maglia), shirts from 29,99 €,
free team keychain, free shipping in Italy. No blue in the design; use the 2tskits logo.

- **Subject used:** `Mai così basso: 17,14 € a maglia ⚽`
- **Preview text:** `Prendi 7 paghi 4, maglie da 29,99 € e portachiavi della tua squadra in regalo.`
- **Reminder (Mon 30):** `Ultime ore: maglie da 17,14 €`

## Lists (in `~/Downloads`)
Source: Shopify customer export `customers_export b_friday.csv` → cleaned (test emails and risky
addresses removed) → `customers_b_friday_resend.csv` (~1,394).

| File | Contacts | Content | Status |
|---|---|---|---|
| `bf_batch1_1000.csv` | 1,000 | All 628 buyers + 372 most recent non-buyer accounts | **Sent** (Resend free plan) |
| `bf_batch2_rest.csv` | 394 | Remaining non-buyers | Verified (MillionVerifier) → split below |
| `bf_batch2_send.csv` | 372 | Batch 2 `ok` only | **Sent 27 Nov 2026** (email 2, separate segment) |
| `bf_batch2_hold.csv` | 10 | 8 unknown + 2 catch-all | Hold — don't send |

Columns: `email, first_name, last_name`. Files don't overlap.

## Batch 1 results
| Delivered | Bounced | Unsubscribed | Delayed |
|---|---|---|---|
| 964 | 34 (3.4% — too high, target < 2%) | 4 | 75 (Microsoft throttling a new domain) |

First day: 1 sale, 3 checkouts reached (recovery covered).

## Next steps
1. **Batch 2:** verified 27 Nov 2026 (MillionVerifier): 372 ok / 12 invalid (dropped) / 8 unknown + 2 catch-all (held).
   **Sent 27 Nov 2026** — email 2 to `bf_batch2_send.csv` (separate segment). Results: TBD.
2. **Mon 30:** "Ultime ore" reminder to batch 1 + batch 2 recipients.
3. **Spamhaus:** follow up removal of `2tskitsofficial.com`.
4. **WordPress list:** see section below. (Old note: — confirm origin (buyers / newsletter OK;
   account-only is grey area; anything from the hack period: never send). Must be verified before sending.
   Warm up gradually (2k → 3k → rest), stop if bounces > 3%. Exceeds the 5,000-contact plan.)

## Decisions
- One Resend account may host both ecommerce stores; keep Certilang in a separate team/account.
- Don't send anything from Claude — user sends from the Resend dashboard.

## WordPress customer list (added 27 Nov 2026)
Source: `wp_data/customers.csv` (WooCommerce export, 12,132 emails, gitignored — personal data).
Customers are recent (last orders 2025-03 → 2026-09); 9,733 paid at least once.

Cleaning: 99 domain typos fixed (gmail.con, gnail.com…), 24 invalid/test removed, 1,281 dropped
because they're already in the Shopify batches (batch 1 already emailed them).

| File (`~/Downloads`) | Contacts | Status |
|---|---|---|
| `wp_buyers_to_verify.csv` | 9,082 | Buyers, newest first — verify, then send |
| `wp_nonbuyers_to_verify.csv` | 1,722 | Never paid — lower priority, grey area for consent |
| `wp_removed.csv` | 24 | Invalid / test |

Only ~3,091 buyers have a first name → `{{{contact.first_name|a te}}}` fallback matters.
Plan: verify buyers (MillionVerifier 10K pack) → warm up the new sending domain in waves, most recent
buyers first, stop if bounces > 3%. Resend plan must cover the contact count.

## Email 2 (batch 2 + WordPress buyers) — drafted 27 Nov 2026
- HTML: `docs/emails/black-friday-email-2.html`. UTM campaign `black_friday_2026_b2`.
- Banner: `public/banners/Blackfriday banner.png` compressed to `~/Downloads/bf-email-banner.jpg` (~230 KB).
  Host it on the Shopify CDN (`.store`) — not `.com` (Spamhaus). Uploaded: https://cdn.shopify.com/s/files/1/0789/7484/5181/files/bf-email-banner.jpg?v=1795799218
- Suggested subject: `Ultimi giorni: maglie a 17,14 € ⚽` · preview: `Prendi 7 paghi 4, portachiavi in regalo. Termina lunedì.`

### WordPress buyers — batches (split 27 Nov 2026)
`~/Downloads/wp_batches/wp_batchNN.csv`, 1,000 each, newest buyers first (columns `email, first_name, last_name`).
Flow per batch: verify on MillionVerifier → send only `ok` → separate Resend segment → check bounces before next batch.

| Batch | Contacts | Last order range | With name | Status |
|---|---|---|---|---|
| 01 | 1,000 | 2026-07-04 → 2025-12-21 | 891 | Verified: 958 ok → `wp_batch01_send.csv` · 20 invalid · 21 held · 1 role removed — **Sent 27 Nov 2026** (delivery good in first 20 min; final bounce rate TBD) |
| 02 | 1,000 | 2025-12-21 → 2025-11-18 | 508 | Verified: 937 ok → `wp_batch02_send.csv` (495 with name) · 44 invalid + 1 disposable dropped · 18 held (15 unknown + 3 catch-all) → `wp_batch02_hold.csv` — **Sent 27 Nov 2026** (Resend segment `BF26 – WP buyers 02`; results TBD) |
| 03 | 1,000 | 2025-11-18 → 2025-10-27 | 326 | Verified: 922 ok → `wp_batch03_send.csv` (315 with name) · 50 invalid dropped · 27 held (20 unknown + 7 catch-all) → `wp_batch03_hold.csv` · 1 role (`info@orangesquare.it`) removed — ready to send (segment `BF26 – WP buyers 03`) |
| 04 | 1,000 | 2025-10-27 → 2025-10-10 | 323 | Verified: 936 ok → `wp_batch04_send.csv` (317 with name) · 46 invalid dropped · 18 held (15 unknown + 3 catch-all) → `wp_batch04_hold.csv` — ready to send (segment `BF26 – WP buyers 04`) |
| 05 | 1,000 | 2025-10-10 → 2025-09-28 | 320 | Verified: 881 ok → `wp_batch05_send.csv` (295 with name) · 43 invalid dropped · 20 held (17 unknown + 3 catch-all) · 1 role (`info@fmangiaracina.it`) removed · **55 unverified** (46 iCloud, 4 alice.it, 3 me.com, 2 tim.it — MillionVerifier got no answer) → `wp_batch05_recheck.csv`, re-verify later — ready to send (segment `BF26 – WP buyers 05`) |
| 06 | 1,000 | 2025-09-28 → 2025-09-18 | 307 | Verified: 932 ok → `wp_batch06_send.csv` (301 with name) · 50 invalid dropped · 17 held (13 unknown + 4 catch-all) · 1 unverified (tin.it) → `wp_batch06_recheck.csv` — ready to send (segment `BF26 – WP buyers 06`) |
| 07 | 1,000 | 2025-09-18 → 2025-08-27 | 288 | Verified: 940 ok → `wp_batch07_send.csv` (279 with name) · 42 invalid + 1 disposable dropped · 16 held (14 unknown + 2 catch-all) · 1 role (`producer@chrislapolla.com`) removed — ready to send (segment `BF26 – WP buyers 07`) |
| 08 | 1,000 | 2025-08-27 → 2025-07-31 | 126 | Verified: 940 ok → `wp_batch08_send.csv` (121 with name) · 45 invalid dropped · 14 unknown held → `wp_batch08_hold.csv` · 1 role (`info@longodomenico.it`) removed — ready to send (segment `BF26 – WP buyers 08`) |
| 09 | 1,000 | 2025-07-31 → 2025-03-16 | 2 | Verified 2 Dec 2026: 895 ok → `wp_batch09_send.csv` · 69 invalid dropped (6.9%, highest so far: oldest list) · 33 held (27 unknown + 6 catch-all) → `wp_batch09_hold.csv` · 3 role removed — ready to send BF prorogato email (segment `BF26 – WP buyers 09`) |
| 10 | 82 | 2025-03-16 → 2025-03-11 | 0 | Verified 2 Dec 2026: 67 ok → `wp_batch10_send.csv` · 13 invalid dropped (15.9%) · 2 held (1 unknown + 1 catch-all) → `wp_batch10_hold.csv`. 09 + 10 combined: `wp_batch09_10_send.csv` (962) — ready to send BF prorogato email |

## Email 3 — Black Friday prorogato (drafted 2 Dec 2026)
Offer extended once, to **Mon 7 Dec 23:59** (same 3 tiers, keychain, free shipping). Christmas phase 1 starts Tue 8 Dec.
- HTML: `docs/emails/black-friday-extended.html`. UTM campaign `black_friday_2026_ext` (`utm_medium=email`).
- Banner: same as email 2 (no dates on it): https://cdn.shopify.com/s/files/1/0789/7484/5181/files/bf-email-banner.jpg?v=1795799218 — the "prorogato" headline is HTML text above it.
- Subject: `Prorogato: il Black Friday continua fino a lunedì ⚽` · preview: `Prendi 7 paghi 4: 17,14 € a maglia, portachiavi in regalo. Il regalo di Natale perfetto per chi ama il calcio.`
- Alt subject for WP batches 03–08 (first email from us): `Black Friday fino a lunedì 7: prendi 7 paghi 4 ⚽`
- No 34,99 € strikethrough this time: in December the "was" price must be the lowest of the last 30 days (Omnibus).
- **Don't send until the Shopify 3x2 discount is fixed** (it only applied on 5/7-shirt orders on 2 Dec).
- No Christmas order deadlines in this email (owner's choice): only a generic Christmas gift box.
- Send: Thu 3 Dec 08:00–10:00. Warmed lists (Shopify batch 1+2, WP 01–02)
  in one go; WP 03–08 in waves, 1–2 batches a day, check bounces < 3% before the next.
- Planned follow-up: Mon 7 Dec, engaged only, `Ultimo giorno: il Black Friday finisce stanotte`.
- Results: TBD.

## Black Friday results (checked 15 Dec 2026 from the site DB, 20 Nov → 14 Dec)
Paid = status PROCESSING (owner: processed means paid). Matched order emails against the sent lists.

| List | Paid orders | Revenue |
|---|---|---|
| Shopify batch 1 | 7 | €409.87 |
| Shopify batch 2 | 0 | — |
| WP 01 | 3 | €242.41 |
| WP 02 | 5 | €532.31 |
| WP 04 | 1 | €64.98 |
| WP 07 | 2 | €124.96 |
| WP 03, 05, 06, 08, 09–10 | 0 | — (send status unclear) |

- People on an email list: **18 paid orders, €1,374.53 = 63% of all paid revenue** (€2,179.23, 32 orders).
- Only 6 of those carry the email UTM (`black_friday_2026` / `_b2`); the rest show as direct/Google, so they read the
  email and came back on their own. UTM undercounts email by about 3×. No orders at all with `black_friday_2026_ext`.
- **Checkout leak:** 51 orders still PENDING (26 people, 17 of them never paid anything). The site's recovery sequence
  already ran on 50 of them (`recoveryStep` 3). Spikes: 28 Nov 19 orders → 2 paid, 4 Dec 12 → 2 paid
  (likely the 3x2 discount bug found on 2 Dec).

## Christmas E1 — Speciale Natale (drafted 15 Dec 2026)
- HTML: `docs/emails/xmas26-e1-speciale-natale.html`, UTM `xmas26_e1`. Offer = BF tiers + keychain until Thu 31 Dec 23:59.
- No Christmas delivery promise (cutoffs passed), no strikethrough prices (Omnibus). No printable gift card (owner's choice).
- Banner: `~/Downloads/xmas-email-banner.jpg` (cropped from `public/home/2tskits speciale natale.jpg`, offer text removed like the BF banner) → uploaded: https://cdn.shopify.com/s/files/1/0789/7484/5181/files/xmas-email-banner.jpg?v=1797358051
- Subject: `Speciale Natale: le offerte del Black Friday fino al 31 dicembre 🎄` · preview: `Prendi 3 paghi 2, 5 paghi 3, 7 paghi 4 + portachiavi della tua squadra in regalo.`
- Audience: existing Resend segments that already received BF emails (Shopify batch 1+2, WP 01–08 as sent). Results: TBD.

## Christmas E2 — Offerta d'inverno (drafted 18 Dec 2026)
- HTML: `docs/emails/xmas26-e2-offerta-inverno.html`, UTM `xmas26_e2`. Same offer as E1 (3x2 / 5x3 / 7x4 + keychain, free shipping) until Thu 31 Dec 23:59.
  Navy + ice blue to match the owner's Winter Sale banner. Avoids the word "saldi" (regional start dates are in January).
- Banner: `~/Downloads/winter-email-banner.jpg`, `public/home/2tskits winter sale en.jpg` with only the top part removed
  (title + buy 3/5/7 tiers). **Mistake:** the badge, CTA and trust row were left in English and the email went out like that
  on 18 Dec 2026 (~4,000 contacts). Italian version made the same day: `~/Downloads/winter-email-banner-it.jpg`
  (badge, CTA and trust row repainted in Italian, same size). Fix: Shopify Files → Replace file on `winter-email-banner.jpg`,
  so the same URL serves the Italian banner to people who open later. Rule: every email image must be fully Italian.
  Owner's own Italian banner uploaded 18 Dec 2026 and now used in the HTML: https://cdn.shopify.com/s/files/1/0789/7484/5181/files/winter-email-banner-it.jpg?v=1797617547
  Uploaded: https://cdn.shopify.com/s/files/1/0789/7484/5181/files/winter-email-banner.jpg?v=1797599835
- Subject: `Offerta d'inverno: prendi 7 paghi 4 ❄️` · preview: `Maglie da 29,99 €, portachiavi della tua squadra in regalo. Fino al 31 dicembre.`
- No Christmas delivery promise, no strikethrough prices (Omnibus). Audience: same segments as E1. Results: TBD.
