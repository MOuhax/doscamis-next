# DosCamis on Workers Free

The target is a private build of `MOuhax/doscamis-next` on branch `main`. The Worker name is `doscamis-next`. The configuration has no DNS routes, public workers.dev URL, version preview URLs, cron triggers, R2 buckets, Images binding or paid resources.

## Check a build

Use Node 24 and a clean copy of the Spanish repository with no environment files. Keep development secrets in the original checkout. OpenNext can copy dotenv files into its server bundle, so the build refuses them and an inherited DATABASE_URL. Build on a clean checkout even when running locally.

```sh
npm ci
npm run cf:check
```

This generates the Prisma client, compiles Next.js with OpenNext and runs a Wrangler deployment dry run. It does not upload a Worker. For an interactive local test run `npm run cf:preview`. Check `/api/gone` for 410, `/robots.txt` for 200, and `/images/doscamis/logo.svg` for 200. The storefront requires a runtime database connection. Static checks alone cannot validate catalog rendering.

## Git integration

Use Cloudflare Workers & Pages with the Spanish repository only, root directory `/`, Node 24 and build command `npm run cf:check` for validation. Keep deployment disabled during validation. A Workers Builds deployment command can publish a version even when the build itself is a dry run. Do not connect the Italian repository or copy its settings. Do not schedule cart recovery. The Spanish repository must have no workflow targeting the Italian store.

Keep database and auth secrets out of Git, Wrangler configuration, build variables and browser bundles. Use only intended public values for NEXT_PUBLIC_* during builds. Configure a separate test database at runtime for an isolated preview, with a read-only account for catalog testing. Supply it through a local ignored `.dev.vars` for local Wrangler tests, or a Worker secret for a private remote test. Never include production secrets in a preview. Leave Shopify and email integrations disconnected during validation.

## Before going live

- Test catalog pages, login and private paths in isolation. Checkout requires separate owner approval. Keep the domain unbound during testing.
- Workers Free allows 100,000 daily requests and 10 ms of CPU per invocation. Measure uncached page renders on Workers before deciding whether the free plan can handle the store. Local CPU time is not a quota test.
- This configuration serves original images and uses no persistent ISR cache. Review load on the catalog, image bandwidth, cache freshness and invalidation before production. Never cache personal or order data publicly.
- Check the Node middleware spam filter and legacy redirects. The OpenNext adapter considers Node middleware experimental.

See [Cloudflare limits](https://developers.cloudflare.com/workers/platform/limits/), [OpenNext configuration](https://opennext.js.org/cloudflare/get-started) and [database guidance](https://opennext.js.org/cloudflare/howtos/db).
