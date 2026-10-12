# 2TSKits SEO Action Plan

## Current Worktree Status (September 19, 2026)

This status reflects the local worktree and has not yet been committed or deployed.

| Item | Status | Repository evidence |
|------|--------|---------------------|
| Product meta descriptions | In progress | `src/app/(site)/products/[slug]/page.tsx` now replaces missing or very short descriptions (under 80 characters) with a richer Italian fallback containing the product, category, price, shipping, returns, and sizes. The representative Inter example is 156 characters. Descriptions already 80-119 characters are still accepted, so final length validation remains. |
| Default site name | Implemented locally | `src/get-api-data/seo-setting.ts` now falls back to `2TSKits` instead of `Cozy-commerce` when neither the database nor `SITE_NAME` supplies a value. |
| Category meta descriptions | Partial, pre-existing | A fallback exists, but any non-empty database description is accepted even when it is only the category title. Length-aware validation is still required. |
| Sitemap double slash | Open | `src/app/robots.ts` appends `/sitemap.xml` directly to `NEXT_PUBLIC_SITE_URL`; a trailing slash in the environment value can still produce `//sitemap.xml`. |
| H1 coverage | Partial, pre-existing | Homepage hero, product, and category templates contain H1 elements. The shop page still has no H1. |

### Next verification

- Run lint/type/build checks for the local SEO changes.
- Test generated metadata with short, medium, long, and missing product descriptions.
- Confirm production environment URLs do not end in `/`, or normalize them in code.
- Re-crawl the deployed site after release before closing audit findings.

## Catalog Discovery Phase 1 (Completed Locally — September 19, 2026)

- [x] Standardized 812 product titles without changing any product slugs.
- [x] Consolidated duplicate tag casing/spelling and inferred controlled team, season, kit-type, audience, edition, and collection tags across the catalog.
- [x] Assigned 25 genuine uncategorized products; deactivated the remaining `test` placeholder. There are now zero active uncategorized products.
- [x] Normalized variant sizes such as `xxl`, `xxxl`, and `3XL`.
- [x] Replaced fake `Image N` color labels with the non-facetable `Default` placeholder.
- [x] Added Algolia Italian/English jersey synonyms and searchable category, tag, size, and color facets.
- [x] Added storefront filtering by available size and repaired tag-group matching for tags containing spaces.
- [x] Rebuilt Algolia with 1,322 active products.
- [x] Saved a local, gitignored JSON rollback snapshot before applying the database transaction.
- [x] Verified the migration is idempotent and completed a production build successfully.

## Critical Priority (Fix Immediately)

### 1. Fix Product Meta Descriptions
**Status:** 🟡 Implemented locally; validation and deployment pending

**Current:** "Inter Away 26/27" (16 characters)
**Required:** 120-160 characters

**Fix in:** `src/app/(site)/products/[slug]/page.tsx`

```typescript
// Update generateMetadata to create proper descriptions
const description = product.shortDescription ||
  `Acquista ${product.title} su 2TSKits. Kit calcio replica di alta qualità a €${currentPrice.toFixed(2)} con spedizione gratuita in Italia. Disponibile in tutte le taglie.`;
```

### 2. Fix Category Meta Descriptions
**Status:** 🟡 Partial; fallback exists, but short database values still bypass it

**Current:** "Serie A" (7 characters)
**Required:** 120-160 characters

**Fix in:** `src/app/(site)/categories/[slug]/page.tsx`

The description is being set but may be empty from database. Add fallback:
```typescript
const description = category.description?.replace(/<[^>]*>/g, "").trim() ||
  `Scopri tutti i kit ${category.title} su 2TSKits. Maglie di alta qualità a prezzi accessibili con spedizione gratuita in Italia.`;
```

### 3. Fix Double Slash in Sitemap URL
**Status:** 🔴 Open

**Current:** `Sitemap: https://2tskitsofficial.com//sitemap.xml`
**Fix:** Remove double slash

**Check:** `src/app/robots.ts` - ensure no double slashes in template literals

---

## High Priority (Fix Within 1 Week)

### 4. Add H1 Tags
**Status:** 🟡 Partial

Verified in the repository:
- Homepage hero: H1 present
- Product template: H1 present
- Category template: H1 present
- Shop page: H1 missing

**Shop:** Add visually hidden H1 or visible heading

### 5. Implement Review System
- Add review collection (post-purchase emails)
- Store reviews in database
- Add aggregateRating to Product schema when reviews exist

### 6. 301 Redirects for Old Products
Create redirect map for old product URLs (2024-25 season) to new versions or category pages.

---

## Medium Priority (Fix Within 1 Month)

### 7. Expand Product Descriptions
- Add 200+ word descriptions to top products
- Include materials, sizing, care instructions
- Add keywords naturally

### 8. Create Buying Guides
Content ideas:
- "Guida alle taglie: come scegliere la maglia giusta"
- "Kit originali vs repliche: cosa sapere"
- "Le migliori maglie retro della Serie A"

---

## Implementation Checklist

- [x] Implement richer product meta-description fallback locally
- [ ] Validate product meta-description lengths and deploy
- [ ] Fix category meta descriptions
- [ ] Fix sitemap double slash
- [x] Verify H1 on homepage
- [ ] Add H1 to shop page
- [x] Verify H1 on product template
- [x] Verify H1 on category template
- [x] Replace the legacy `Cozy-commerce` site-name fallback with `2TSKits` locally
- [ ] Set up review collection
- [ ] Add aggregateRating schema
- [ ] Create redirect map for old products
- [ ] Expand top 50 product descriptions
- [ ] Create 3 buying guide articles

---

## Monitoring

After fixes, monitor:
1. **Google Search Console** → Coverage report for indexing
2. **Google Search Console** → Performance for CTR improvements
3. **Rich Results Test** → Verify Product schema eligibility
4. **PageSpeed Insights** → Core Web Vitals
