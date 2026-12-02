# Email marketing strategy (the system, not one campaign)

Written 30 Nov 2026. Day-to-day state (lists, batches, results) is in `docs/email-marketing.md`.
December dates are in `docs/marketing-dec-2026.md`. This file covers how the system works long-term.

## What we're paying for, and what has to pay it back
- Resend Pro Marketing (10,000 contacts) + MillionVerifier 10K credits.
- Asset: **~9,200 past buyers** (WordPress) + ~1,400 Shopify contacts. Repeat buyers = **50% of revenue**, and
  **9,106 buyers haven't ordered since before Mar 2026.** That's the money: win them back.
- Realistic numbers per full send to ~9,000: ~2% click → ~180 visits → 3–5% buy → **~5–9 orders ≈ €450–850**.
  One email alone won't pay for itself. The return comes from **sending every week + automations + team segments**.

## 1. Deliverability: if the inbox fails, nothing else matters
| Rule | Target / action |
|---|---|
| Bounce rate per send | < 2% (stop and check anything above 3%) |
| Spam complaints | < 0.1% (Gmail/Yahoo block senders above 0.3%) |
| Only send to | MillionVerifier `ok`. Never `unknown`/`catch-all`/`invalid` |
| New domain warm-up | WP batches 03–08 one or two per day, oldest batches last |
| Sunset | Anyone with no open/click in **90 days** gets 1 last "vuoi restare?" email, then out |
| Same From every time | `2tskits <send@2tskitsofficial.store>`, reply-to real mailbox |
| Monitoring | Set up **Google Postmaster Tools** for `2tskitsofficial.store` (free, shows Gmail spam rate) |
| Links/images | `.store` / Shopify CDN only while `.com` is on Spamhaus |
| Unsubscribe | Visible link in every email + one-click header. Remove unsubscribes from every segment |

## 2. Segments (built from `wp_data` + Shopify)
| Segment | How to build | Size (approx.) | What they get |
|---|---|---|---|
| **Engaged** | Opened/clicked last 30 days (Resend) | grows with each send | All emails (up to 2/week in peaks) |
| **VIP** | 2+ paid orders on different days | ~1,300 | Early access, best code, first look at new kits |
| **By team** | Most-bought team per buyer (`order_items.csv`) | Juve 1,889 · Milan 1,347 · Inter 916 · Roma 913 · Napoli 584 · Palermo 522 · Como 483 · Real 482 · Barça ~720 · Italia 415 | Their team's new/retro shirts first in the email |
| **Recent buyers** | Ordered last 60 days | small | Post-purchase flow, no discount emails for 14 days |
| **Lapsed** | Last order > 6 months | ~9,000 | Win-back with a reason to come back |
| **Never bought** (1,722 WP) | — | — | **Don't email** (no consent basis) |

Team segments are the biggest lever: "Juventus fan → new Juve kit with your name" beats a generic "-30%".
Club names inside the email are fine (the no-club-names rule is for ad text). The no-replica wording rule applies everywhere.

## 3. Cadence
- **Baseline: 1 email/week** to everyone + 1 extra to Engaged in peak periods (Dec, Jan, Aug–Oct season launch).
- Best send times from the order data: **08:00–10:00** or **19:00–20:30**, Tue–Thu or Sun evening.
- Every email: **1 offer, 1 big image, 1 button**, mobile first, under ~100 KB of HTML, name fallback `a te`.

### Monthly rhythm (after the December calendar)
| Week | Email type |
|---|---|
| 1 | New arrivals by team (segmented, 4–6 versions of the same template) |
| 2 | Personalisation story: real names/numbers people choose, photos of delivered shirts |
| 3 | Offer (3x2 or a code), with an end date |
| 4 | Retro/special or national teams, or a "last chance" for week 3's offer |

## 4. Automations: the part that keeps earning
Ordered by money per hour of work:
1. **Abandoned checkout.** 62% of new-site checkouts never pay. Shopify has this built in (Settings → Notifications).
   ⚠️ It's checkout configuration, so it needs your approval before anyone changes it (AGENTS.md).
2. **Post-purchase** (sent by our site via the Resend API when an order is paid):
   - Day 0: thank you + **real delivery time** (6–10 working days, +4–6 if personalised). This cuts "where's my order"
     messages and chargebacks.
   - Day ~14 (after delivery): ask for a review/photo, real reviews only.
   - Day 30: "complete the set" → the 3x2 with their team.
3. **Win-back**: 90 days without an order → their team's new kit. 180 days → small code. Then sunset.
4. **Welcome** for new subscribers: the site **has no working signup today** (`Common/Newsletter` isn't used
   anywhere, and its form doesn't submit). Add a signup form/popup with a consent checkbox → Resend contact →
   welcome email with a first-order code. That's the only way the list grows without ads.

## 5. Measure every send (fill a row in `docs/email-marketing.md`)
UTM on every link: `utm_source=email&utm_medium=email&utm_campaign=<name>&utm_content=<segment>`.

| Metric | Healthy | Where |
|---|---|---|
| Delivered | > 97% | Resend |
| Bounce / complaints | < 2% / < 0.1% | Resend |
| Click rate | 1.5–3% | Resend |
| Unsubscribe | < 0.5% | Resend |
| **Paid orders + revenue** | the one that counts | Shopify/GA4 by `utm_campaign` |
| **Revenue per recipient** | goal ≥ €0.10 | revenue ÷ delivered |

Opens are inflated by Apple Mail and only useful as a trend. Judge emails on clicks and paid orders.

## 6. Build order
| # | What | Who | When |
|---|---|---|---|
| 1 | Finish warm-up of WP batches 03–08 with the Christmas email | user sends | 1–4 Dec |
| 2 | Google Postmaster Tools for `.store` | user (DNS TXT) | this week |
| 3 | Team + VIP + lapsed segment CSVs from `wp_data` | Claude | this week |
| 4 | Abandoned checkout email on Shopify | needs checkout approval | this week |
| 5 | Signup form + welcome email via Resend | Claude (site code) | Dec |
| 6 | Post-purchase flow (day 0 / 14 / 30) | Claude (site code) | Dec–Jan |
| 7 | Win-back + sunset flows | Claude | Jan |
| 8 | Spamhaus delisting of `.com` → move back to the main domain later | user | ongoing |
