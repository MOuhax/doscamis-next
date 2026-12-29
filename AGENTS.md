# Repository Rules

## Checkout approval gate

The checkout area is protected. Before modifying the checkout page, Shopify checkout API, checkout redirect logic, cart-to-checkout behavior, or checkout-related database schema or configuration, stop and ask the user for explicit approval.

- Read-only investigation is allowed without approval.
- A request to work elsewhere in the repository is not checkout approval.
- Even when a task appears to require a checkout change, explain the proposed checkout change and wait for the user's explicit approval before editing files, changing production data, or deploying it.
- Approval applies only to the specific checkout change described in that request.


## Shared database (DosCamis)

This repo is the DosCamis (Spain, doscamis.com) fork of 2tskits-cozy. It shares the production Prisma database and Cloudinary with 2tskitsofficial.com.

- Never run `prisma db push`, `prisma migrate` or anything else that changes the database schema from this repo. Schema changes are made in 2tskits-cozy only; then copy `prisma/schema.prisma` here unchanged.
- Never reindex the shared Algolia index or run catalogue import/cleanup scripts from here without checking they won't overwrite 2tskits data.
- Do not schedule `/api/shopify/recover-carts` or other cron routes for this deployment; 2tskits already runs them against the same database.
- Pull fixes from the original with `git fetch upstream && git merge upstream/main`.
