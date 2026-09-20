# Repository Rules

## Checkout approval gate

The checkout area is protected. Before modifying the checkout page, Shopify checkout API, checkout redirect logic, cart-to-checkout behavior, or checkout-related database schema or configuration, stop and ask the user for explicit approval.

- Read-only investigation is allowed without approval.
- A request to work elsewhere in the repository is not checkout approval.
- Even when a task appears to require a checkout change, explain the proposed checkout change and wait for the user's explicit approval before editing files, changing production data, or deploying it.
- Approval applies only to the specific checkout change described in that request.

