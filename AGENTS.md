# Repository Rules

## ⛔ Top priority: protect the live Italian store

This repo is **DosCamis** (Spain, doscamis.com), a fork of 2tskits-cozy. The Italian site **2tskitsofficial.com is live and taking orders**. It shares the same production Prisma database and Cloudinary with this repo. Nothing done here may put it at risk. When in doubt, stop and ask the user.

### Never touch the Italian website
- Only edit files inside this `doscamis` folder. Never edit, create, move or delete anything in `../2tskits-cozy` or any other folder outside this repo.
- Never push to the `upstream` remote (2tskits-cozy on GitHub). Pulling fixes with `git fetch upstream && git merge upstream/main` is fine.
- Never change the 2tskits Vercel project, its environment variables, domains or deployments.

### The database is read-only for agents
The database is the **live production database** of the Italian store (products, orders, customers).
- Reading is fine: SELECT queries, `prisma.*.findMany/findUnique/count`, read-only scripts.
- **Never write.** No `create`, `update`, `upsert`, `delete`, `createMany`, `updateMany`, `deleteMany`, `$executeRaw`, INSERT/UPDATE/DELETE/TRUNCATE/DROP/ALTER, and no data fixes, seeds, imports, backfills or cleanups. This applies even if the user's request seems to need it: explain what you would change and wait for explicit approval of that exact change.
- **Never change the schema.** No `prisma db push`, `prisma migrate` (dev/deploy/reset), `prisma db execute`. Schema changes are made only in 2tskits-cozy, then `prisma/schema.prisma` is copied here unchanged. Do not edit `prisma/schema.prisma` in this repo.
- Never use Prisma Studio to edit records.
- Do not run any script in `scripts/` that writes to the database, Cloudinary or Algolia. Read a script before running it; if it writes, don't run it.
- Code you write for the Spanish site may keep the existing write paths that customers use (cart, checkout, orders, sign-up) unchanged, but do not add new tables, columns or write paths without approval.

### Shared services are off limits
- **Cloudinary:** don't upload, rename, overwrite or delete assets. Use existing image URLs.
- **Algolia:** never reindex or write to the shared index. A separate Spanish index needs the user's approval first.
- **Shopify:** the user handles Shopify. Don't change Shopify settings, products, webhooks or the checkout redirect.
- **Email (Resend/SMTP):** never send emails or campaigns to customer lists.
- **Crons:** don't schedule `/api/shopify/recover-carts` or other cron routes for this deployment; 2tskits already runs them on the same database.


## Checkout approval gate

The checkout area is protected. Before modifying the checkout page, Shopify checkout API, checkout redirect logic, cart-to-checkout behavior, or checkout-related database schema or configuration, stop and ask the user for explicit approval.

- Read-only investigation is allowed without approval.
- A request to work elsewhere in the repository is not checkout approval.
- Even when a task appears to require a checkout change, explain the proposed checkout change and wait for the user's explicit approval before editing files, changing production data, or deploying it.
- Approval applies only to the specific checkout change described in that request.
