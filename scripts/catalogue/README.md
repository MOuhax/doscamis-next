# Shirt imports

Run `npm run catalog:gaps` to check the current season, or pass its starting year as in `npm run catalog:gaps -- 2026`. This reads active products and groups likely missing adult shirts by club. Verify release, photos, variants and supply before importing. The report does not visit other websites.

## Prepare a batch locally

Use [the December release](2026-12.json) as the format. Start a new JSON file outside version control, e.g. `catalog-backups/next.json`. Each photo needs a source URL and a local `file` path in place of `sha256`. List the front photo first. Include only reviewed product photos. Use `kids: true` with category `completini-bambino` for a standalone kids shirt. Add new club aliases to `src/utils/clubs.ts` if needed.

```sh
npm run catalog:shirts -- catalog-backups/next.json --stage
npm run catalog:shirts -- catalog-backups/next.reviewed.json
```

Staging copies the photos into the ignored directory `catalog-backups/shirts` and writes the reviewed manifest with file hashes. It never fetches the URLs. The second command previews the additions against the configured database. A fresh checkout needs the matching cached photos to publish missing records.

## Publish reviewed shirts

```sh
npm run catalog:shirts -- catalog-backups/next.reviewed.json --apply
```

The import uses the store’s shirt defaults of €34.99 list, €29.99 selling price, stock setting 100, S–XXL for adults and four BAMBINO sizes for kids. It uploads to Cloudinary, creates new active listings and syncs them individually to Algolia. It skips matching existing shirts and never reactivates a retired URL. It does not handle full kits, whose prices differ.

Each run saves a local receipt with product IDs, slugs, source pages and hosted image URLs. If an index sync fails after a product is created, use the receipt to check the last product in Algolia and sync that ID with the existing `syncProductToAlgolia` helper. Rerunning the import skips created products. Check the public product pages and search results after publication.
