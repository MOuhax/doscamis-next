# 4. Schema / Structured Data — 82/100

**What works:** Organization and WebSite on every page. Product pages have Product with Offer, `priceValidUntil`, `availability`, `shippingDetails` (IT, €0, 6–9 days) and `hasMerchantReturnPolicy` (14 days), plus a BreadcrumbList. Category and team hubs have CollectionPage, a **URL-only ItemList** (verified live) and a BreadcrumbList. There is FAQPage on `/faq`, Article on blog posts, and AboutPage/ContactPage.

| Severity | Finding | Evidence | Fix |
|---|---|---|---|
| Info | GSC still shows Merchant-listing warnings on category pages | Last crawled 19 Sep, before the switch to a URL-only ItemList | No action needed. Clears on recrawl. |
| Medium | `shippingDetails.transitTime` (6–9) ≠ visible copy (6–10 working days) | Product page | Match the schema to the visible copy |
| Medium | Brand = "2TSKits" for club kits | Product `brand` | Acceptable under the wording rule. Don't add `gtin` or club brands. |
| Low | No `aggregateRating`/`review` | GSC warnings on every product | Add only once real on-site reviews exist. Don't mark up the Instagram screenshots or the hard-coded ★★★★★. |
| Low | Missing `og:image` and logo `ImageObject` dimensions | Organization schema | Optional |
