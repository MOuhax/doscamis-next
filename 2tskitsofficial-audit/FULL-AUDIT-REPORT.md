# 2TSKits SEO Audit Report

**Site:** https://2tskitsofficial.com
**Date:** September 19, 2026
**Business Type:** E-commerce (Football Kits)

---

## Repository Reconciliation (September 19, 2026)

The scores and findings below describe the audited deployed site at the time of the crawl. A review of the current local repository found the following differences. These local changes are not yet committed or deployed.

| Finding | Current repository state |
|---------|--------------------------|
| Product meta descriptions | A local edit in `src/app/(site)/products/[slug]/page.tsx` generates a richer fallback when the stored short description is missing or under 80 characters. It includes product title, category, price, free shipping, easy returns, and available sizes. A representative audited product produces a 156-character description. Descriptions of 80-119 characters still need validation against the 120-character target. |
| Site-name fallback | A local edit in `src/get-api-data/seo-setting.ts` changes the final fallback from `Cozy-commerce` to `2TSKits`. |
| Category meta descriptions | The template already has a generic fallback, but short non-empty database descriptions still take precedence. The audited `Serie A` case therefore remains open. |
| H1 tags | Homepage hero, product, and category templates already contain H1 elements. The shop template still lacks one. The original blanket “missing H1” finding should be read as a deployed-crawl observation, not the current repository state. |
| Sitemap double slash | Still open. `robots.ts` concatenates the environment URL without stripping a possible trailing slash. |

### Local change disposition

- Product metadata improvement: implemented locally, pending checks and deployment.
- Brand fallback correction: implemented locally, pending checks and deployment.
- Audit score: unchanged until the fixes are deployed and the live site is re-crawled.

---

## Executive Summary

### SEO Health Score: 78/100

| Category | Score | Weight | Weighted |
|----------|-------|--------|----------|
| Technical SEO | 85/100 | 22% | 18.7 |
| Content Quality | 65/100 | 23% | 15.0 |
| On-Page SEO | 70/100 | 20% | 14.0 |
| Schema/Structured Data | 90/100 | 10% | 9.0 |
| Performance | 80/100 | 10% | 8.0 |
| AI Search Readiness | 85/100 | 10% | 8.5 |
| Images | 75/100 | 5% | 3.8 |
| **TOTAL** | | | **78.0** |

### Top 5 Critical Issues

1. **Product/Category meta descriptions too short** - Many pages have 7-20 character descriptions instead of 120-160
2. **Missing H1 tags** - Homepage, shop page, and product pages lack proper H1
3. **Double slash in sitemap URL** - robots.txt points to `//sitemap.xml`
4. **No review/rating data in Product schema** - Missing aggregateRating hurts rich snippets
5. **Old product URLs returning 404** - Broken links from previous seasons

### Top 5 Quick Wins

1. Fix meta descriptions on all product pages (automated fix possible)
2. Add H1 tags to key pages
3. Fix double slash in sitemap URL
4. Add review collection system for Product schema
5. Set up 301 redirects for old product URLs

---

## Technical SEO (85/100)

### What Works Well
- ✅ HTTPS enabled with HSTS (max-age=31536000)
- ✅ Clean robots.txt blocking admin/checkout/cart
- ✅ Dynamic sitemap with 1,050+ URLs
- ✅ Proper canonical URLs on most pages
- ✅ Security headers implemented (X-Frame-Options, X-Content-Type-Options, Referrer-Policy)
- ✅ Fast Vercel hosting with edge caching (HIT)
- ✅ 410 Gone responses for old WordPress spam paths

### Issues Found

| Issue | Severity | Description |
|-------|----------|-------------|
| Double slash in sitemap URL | Medium | robots.txt has `Sitemap: https://2tskitsofficial.com//sitemap.xml` |
| Missing XML sitemap index | Low | Single sitemap.xml may become large (1,050+ URLs) |
| Old product 404s | High | URLs like `/products/real-madrid-home-kit-2024-25` return 404 |

---

## Content Quality (65/100)

### What Works Well
- ✅ Italian language properly set (lang="it")
- ✅ Good homepage copy with value proposition
- ✅ FAQ page with comprehensive answers
- ✅ llms.txt file for AI crawlers

### Issues Found

| Issue | Severity | Description | Recommendation |
|-------|----------|-------------|----------------|
| Thin meta descriptions | Critical | Product pages have 10-20 char descriptions like "Inter Away 26/27" | Generate 120-160 char descriptions with keywords, price, benefits |
| Category thin descriptions | Critical | "Serie A" as meta description (7 chars) | Add unique 120-160 char descriptions per category |
| Missing H1 tags | High | Homepage, shop, product pages lack H1 | Add semantic H1 to each page template |
| Product descriptions | Medium | Short product descriptions | Add 200+ word unique descriptions |

---

## On-Page SEO (70/100)

### What Works Well
- ✅ Good title tag structure: "Product Name | 2TSKits"
- ✅ Proper canonical implementation
- ✅ Italian locale in Open Graph (it_IT)
- ✅ Twitter cards configured

### Issues Found

| Issue | Severity | Page Type | Current | Recommended |
|-------|----------|-----------|---------|-------------|
| Short meta description | Critical | Products | "Inter Away 26/27" (16 chars) | "Acquista la maglia Inter Away 26/27 su 2TSKits. Kit calcio replica di alta qualità a €34.99 con spedizione gratuita in Italia." (140 chars) |
| Short meta description | Critical | Categories | "Serie A" (7 chars) | "Scopri tutti i kit Serie A su 2TSKits. Maglie Juventus, Inter, Milan, Napoli e tutte le squadre. Spedizione gratuita in Italia." (130 chars) |
| Missing H1 | High | All | None | Add H1 matching page topic |

---

## Schema/Structured Data (90/100)

### What Works Well
- ✅ **Organization schema** - Complete with logo, social profiles, contact
- ✅ **WebSite schema** - SearchAction for sitelinks searchbox
- ✅ **Product schema** - Price, availability, SKU, brand
- ✅ **BreadcrumbList schema** - Proper navigation hierarchy
- ✅ **CollectionPage schema** - Category pages with item count
- ✅ **ItemList schema** - Product listings in categories
- ✅ **FAQPage schema** - FAQ page properly marked up
- ✅ **AboutPage schema** - Chi Siamo page
- ✅ **ContactPage schema** - Contact page

### Issues Found

| Issue | Severity | Description | Recommendation |
|-------|----------|-------------|----------------|
| No aggregateRating | High | Product pages lack review ratings | Implement review system, add aggregateRating when reviews exist |
| No individual reviews | Medium | No Review schema on products | Add customer reviews with proper schema |
| Missing priceValidUntil accuracy | Low | Price valid dates may be outdated | Ensure priceValidUntil is always future date |

---

## Performance (80/100)

### What Works Well
- ✅ Vercel edge caching (X-Vercel-Cache: HIT)
- ✅ Prerendered pages (X-NextJS-Prerender: 1)
- ✅ DNS prefetch enabled
- ✅ Proper cache headers

### Recommendations
- Consider image optimization (WebP/AVIF already on Cloudinary)
- Review third-party script impact
- Implement ISR for product pages

---

## AI Search Readiness (85/100)

### What Works Well
- ✅ **llms.txt** - Comprehensive AI crawler guide
- ✅ Clean content structure
- ✅ Clear value proposition
- ✅ Italian language consistency
- ✅ Organization schema for brand recognition

### Recommendations
- Add more detailed product descriptions for AI citation
- Include comparison content (vs competitors)
- Build topical authority with buying guides

---

## Images (75/100)

### What Works Well
- ✅ Cloudinary CDN for optimization
- ✅ Multiple image formats supported
- ✅ Product images in schema

### Issues Found
- Check alt text coverage across all product images
- Verify lazy loading implementation
- Consider adding more lifestyle/action shots

---

## Priority Action Plan

### Phase 1: Critical Fixes (Week 1)

| Priority | Task | Impact | Effort |
|----------|------|--------|--------|
| Critical | Fix product meta descriptions | High | Medium |
| Critical | Fix category meta descriptions | High | Low |
| Critical | Fix double slash in sitemap URL | Medium | Low |
| High | Add H1 tags to all page templates | Medium | Low |

### Phase 2: High-Impact Improvements (Weeks 2-3)

| Priority | Task | Impact | Effort |
|----------|------|--------|--------|
| High | Implement review collection system | High | High |
| High | Add aggregateRating to Product schema | High | Medium |
| High | Set up 301 redirects for old products | Medium | Medium |
| Medium | Expand product descriptions | Medium | High |

### Phase 3: Content & Authority (Month 2)

| Priority | Task | Impact | Effort |
|----------|------|--------|--------|
| Medium | Create buying guides (e.g., "Come scegliere la taglia giusta") | Medium | High |
| Medium | Add comparison content | Medium | Medium |
| Low | Implement LocalBusiness schema if physical presence | Low | Low |

### Phase 4: Monitoring & Iteration (Ongoing)

- Monitor Google Search Console for indexing issues
- Track Core Web Vitals in field data
- Review and respond to customer reviews
- Update seasonal product content

---

## Files Generated

- `FULL-AUDIT-REPORT.md` (this file)
- `ACTION-PLAN.md` (prioritized tasks)

> Note: The original audit referenced `audit-data.json`, but that file is not present in the current `2tskitsofficial-audit` directory.
