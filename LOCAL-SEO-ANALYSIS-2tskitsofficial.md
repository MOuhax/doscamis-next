# Local SEO Analysis: 2tskitsofficial.com

**Generated:** September 27, 2026
**Domain:** https://2tskitsofficial.com/

---

## Local SEO Score: 28/100

| Dimension | Weight | Score | Max | Status |
|-----------|--------|-------|-----|--------|
| GBP Signals | 25% | 5 | 25 | Critical |
| Reviews & Reputation | 20% | 12 | 20 | Partial |
| Local On-Page SEO | 20% | 6 | 20 | Low |
| NAP Consistency & Citations | 15% | 3 | 15 | Critical |
| Local Schema Markup | 10% | 2 | 10 | Low |
| Local Link & Authority | 10% | 0 | 10 | Critical |

---

## Business Type Classification

**Classification: E-commerce Only (NOT a Local Business)**

Based on the analysis, **2TSKits is a pure e-commerce operation**, not a local business requiring local SEO optimization. Key indicators:

- **No physical store address** displayed anywhere on the site
- **No Google Maps embed** or directions
- **No "Visit us" language** — all transactions are online
- **Worldwide shipping** advertised (not locally focused)
- **Contact via digital channels only**: WhatsApp, Instagram, Email
- **No GBP (Google Business Profile)** integration detected
- **Country indicated as Italy (IT)** in schema, but no street address

### Important Clarification

**Local SEO strategies are NOT applicable to this business model.** 2TSKits operates as an online-only retailer selling football/soccer kits with international shipping. The business does not:

- Serve customers at a physical location
- Target local geographic search terms
- Need Google Maps Pack rankings
- Require GBP optimization

---

## Industry Vertical Detected

**E-commerce / Online Retail — Football/Soccer Merchandise**

Detection signals:
- Product catalog with SKUs, pricing, inventory
- Shopping cart and checkout functionality
- Product categories (Serie A, Premier League, etc.)
- Payment processing (Apple Pay, MasterCard, PayPal, VISA)
- Shipping and returns policies
- No service area business (SAB) indicators

---

## Current Schema Implementation Review

### Organization Schema (Present ✓)
Located in: `src/components/SEO/OrganizationSchema.tsx`

```json
{
  "@type": "Organization",
  "name": "2TSKits",
  "foundingDate": "2023",
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "IT"
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "availableLanguage": ["Italian", "English"]
  },
  "sameAs": [
    "https://www.instagram.com/2tskits.official/",
    "https://www.tiktok.com/@2tskits"
  ]
}
```

**Issues:**
- Uses generic `Organization` instead of `OnlineStore` (Schema.org type introduced 2023)
- Missing `telephone` property (WhatsApp number exists but not in schema)
- Missing `email` property
- Address incomplete — only has `addressCountry`, missing business registration details
- No `areaServed` to indicate shipping destinations

### Product Schema (Present ✓)
Located in: `src/components/SEO/ProductSchema.tsx`

Well-implemented with:
- Product name, description, images
- SKU
- Price with currency (EUR)
- Availability status
- Aggregate ratings (when reviews exist)
- Individual review markup

### Contact Page Schema (Present ✓)
Located in: `src/app/(site)/contact/page.tsx`

Uses `ContactPage` type with nested Organization — appropriate implementation.

---

## NAP Analysis

### Current State

| Element | Value | Source | Status |
|---------|-------|--------|--------|
| **Name** | 2TSKits | Consistent across site | ✓ |
| **Address** | Not provided | — | N/A (E-commerce) |
| **Phone** | +44 7594 633540 | Contact page only | Partial |
| **Email** | contact@2tskitsofficial.store | Contact page | ✓ |

### Phone Number Observation

The WhatsApp number uses a **UK country code (+44)** while the business claims to be based in Italy. This is not necessarily an issue for e-commerce, but creates geographic ambiguity:

- Schema says: `addressCountry: "IT"` (Italy)
- Phone is: UK-based WhatsApp number
- Site language: Italian (primarily)

---

## Review & Trust Signals

### Trustpilot Integration
- **Claimed rating:** "Excellent" with 547 reviews (per site claims)
- **Widget presence:** Referenced in homepage content
- **Direct Trustpilot access:** Blocked (403), cannot verify independently

### On-Site Reviews
- Customer review screenshots displayed in product pages
- Instagram photo gallery showing customer photos
- "5000+ clienti soddisfatti" (5000+ satisfied customers) claim in footer

### Review Schema
- Product-level `aggregateRating` and individual `Review` markup present
- No site-wide review aggregation in Organization schema

---

## What 2TSKits SHOULD Focus On (Instead of Local SEO)

Since local SEO does not apply, here are the **correct SEO priorities** for an e-commerce site:

### 1. E-commerce Schema Improvements (High Priority)

**Change Organization to OnlineStore:**
```json
{
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  "name": "2TSKits",
  "url": "https://2tskitsofficial.com",
  "email": "contact@2tskitsofficial.store",
  "telephone": "+447594633540",
  "paymentAccepted": ["Credit Card", "PayPal", "Apple Pay"],
  "currenciesAccepted": "EUR",
  "priceRange": "€€",
  "areaServed": {
    "@type": "Place",
    "name": "Worldwide"
  }
}
```

### 2. Product Schema Enhancements
Current implementation is solid. Consider adding:
- `gtin` or `mpn` for product identification
- `shippingDetails` in Offer schema
- `hasMerchantReturnPolicy` linking to returns page

### 3. Citation & Trust Building
Since there's no GBP, focus on:
- **Trustpilot profile optimization** — ensure business is claimed and responding
- **Marketplace presence** — if selling on Amazon, eBay, consider linking
- **Social proof consolidation** — Instagram and TikTok already present

### 4. International SEO Considerations
Site appears Italy-focused but ships worldwide:
- Consider `hreflang` tags if expanding to other languages
- Ensure currency/shipping clarity for international visitors

---

## Actions NOT Recommended

The following local SEO tactics are **not applicable** to 2TSKits:

| Action | Reason |
|--------|--------|
| Create Google Business Profile | No physical location to verify |
| Add Google Maps embed | No store to show directions to |
| Build local citations | Not a local business |
| Optimize for "near me" searches | E-commerce doesn't benefit |
| Add NAP to footer | No physical address exists |
| Submit to local directories | Not applicable |
| Target local keywords | National/international focus instead |

---

## Top 10 Prioritized Actions (For E-commerce SEO)

### Critical Priority

1. **Update Organization schema to OnlineStore type**
   - Current: Generic `Organization`
   - Recommended: `OnlineStore` with complete merchant details

2. **Add telephone and email to schema**
   - WhatsApp: `+447594633540`
   - Email: `contact@2tskitsofficial.store`

3. **Remove unused FooterAbout.tsx component**
   - Contains placeholder US address that could cause confusion
   - File: `src/components/Footer/FooterAbout.tsx`

### High Priority

4. **Implement aggregateRating at site level**
   - Add Trustpilot aggregate to Organization schema
   - Requires: Trustpilot widget or manual sync

5. **Add shipping and returns schema**
   - `shippingDetails` on Product offers
   - `hasMerchantReturnPolicy` linking to `/resi-e-rimborsi`

6. **Optimize for e-commerce rich results**
   - Ensure all products have complete schema
   - Test with Google Rich Results Test

### Medium Priority

7. **Clarify business location**
   - Decide: Is this an Italian or UK company?
   - Update schema `addressCountry` and phone to match

8. **Build third-party review presence**
   - Maintain active Trustpilot profile
   - Consider Facebook reviews/recommendations

9. **Implement FAQ schema**
   - FAQ page exists but no FAQPage schema detected
   - Add structured data for FAQ rich results

10. **Social commerce optimization**
    - Instagram Shopping integration (if not present)
    - TikTok Shop consideration for product tagging

---

## Limitations of This Analysis

This analysis **could NOT assess**:

| Gap | What Would Fill It |
|-----|-------------------|
| Actual Trustpilot data | Direct API access or verified widget |
| Backlink profile | Ahrefs, Moz, or SEMrush audit |
| Domain Authority | Moz DA check |
| Organic traffic patterns | Google Analytics / Search Console |
| Competitor positioning | Market analysis tools |
| Conversion performance | Analytics with e-commerce tracking |
| International search visibility | Multi-region rank tracking |

---

## Conclusion

**2TSKits does not need local SEO.** The business operates as a pure e-commerce retailer without a physical storefront.

**Recommended next steps:**
1. Run `/seo technical` for full technical SEO audit
2. Run `/seo schema` for comprehensive schema validation
3. Run `/seo content` for content quality and E-E-A-T assessment
4. Run `/seo ecommerce` for e-commerce-specific optimizations

The current implementation has good foundational schema but uses incorrect types for an online-only business. The priority should be e-commerce SEO optimization, not local SEO.

---

*Analysis performed by seo-local agent | Does not constitute a comprehensive SEO audit*
