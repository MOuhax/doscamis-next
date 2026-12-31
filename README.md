# Next.js Full-Stack Complete eCommerce Solution

A Complete and full-stack eCommerce platform built with Next.js. Launch your online store with core features like product management, secure Stripe payments, built-in custom CMS, and responsive design. Enjoy full control, lifetime free updates, and comprehensive documentation to build, develop, and scale your store effortlessly.

#### [🌐 Visit Website](https://2tskitsfootball.dev/)

#### [📑 Explore Docs](https://2tskitsfootball.dev/docs)

#### [🚀 Live Demo](https://demo.2tskitsfootball.dev/)

2tskitsfootball is powerful full-stack, self-hosted eCommerce solution built with Next.js. Featuring one-click deployment, this platform offers seamless scalability, custom CMS integration, and secure payments—perfect for creating and managing your online store with ease.

This is the free Lite version of 2tskitsfootball, featuring a basic landing page to establish your online presence. It does not include advanced functionality or CMS features like product management or payment processing. Get a premium plan for full e-commerce tools.

| ✨ Features                         | 🎁 2tskitsfootball Free                 | 🔥 2tskitsfootball Pro                        |
|----------------------------------|--------------------------------|--------------------------------------|
| Next.js Pages                    | Static                         | Dynamic Boilerplate Template         |
| Custom CMS                       | Not Included                        | All According to Demo                |
| eCommerce Features          | Not Included                       | Included                             |
| Integrations (DB, Auth, etc.)    | Not Included                   | Included                             |
| Community Support                | Included                       | Included                             |
| Premium Email Support            | Not Included                   | Included                             |
| Lifetime Free Updates            | Included                       | Included                             |

# 2tskitsfootball Installation

Welcome to **2tskitsfootball** — a modern, high-performance ecommerce solution based on Next.js built for scalability and developer productivity.

This guide will walk you through setting up the project locally and deploying it to production using Vercel. Whether you're building an e-commerce MVP or scaling an enterprise storefront, 2tskitsfootball offers the tools and structure to get started quickly.

---

## 🚧 Prerequisites

Before you begin, ensure that the following tools are installed on your machine:

* **[Node.js](https://nodejs.org/)** version 20.0.9 or higher
* **[npm](https://www.npmjs.com/)** version 10.0.0 or higher
* **[Git](https://git-scm.com/)** for version control

We recommend using a version manager like [`nvm`](https://github.com/nvm-sh/nvm) to manage Node.js versions easily.

---

## ⚙️ Environment Setup

Create a `.env` file in the root directory and add the following environment variables:

```env
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
SITE_URL="http://localhost:3000"
SITE_NAME="2tskitsfootball"
GITHUB_CLIENT_SECRET="your_github_client_secret"
GITHUB_CLIENT_ID="your_github_client_id"
GOOGLE_CLIENT_SECRET="your_google_client_secret"
GOOGLE_CLIENT_ID="your_google_client_id"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="your_stripe_publishable_key"
STRIPE_SECRET_KEY="your_stripe_secret_key"
NEXT_PUBLIC_SUCCESS_URL="http://localhost:3000/success?session_id={CHECKOUT_SESSION_ID}"
NEXT_PUBLIC_CANCEL_URL="http://localhost:3000"
NEXT_PUBLIC_ALGOLIA_PROJECT_ID="your_algolia_project_id"
NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY="your_algolia_search_only_api_key"
ALGOLIA_WRITE_API_KEY="your_server_only_algolia_write_api_key"
NEXT_PUBLIC_ALGOLIA_INDEX="your_algolia_index"
EMAIL_SERVER_HOST="smtp.resend.com"
EMAIL_SERVER_PORT=465
EMAIL_SERVER_USER="resend"
EMAIL_SERVER_PASSWORD="your_resend_api_key"
EMAIL_FROM="your_email"
ADMIN_EMAILS="admin@example.com"
SHOPIFY_STORE_URL="https://2tskitsofficial.store"
SHOPIFY_WEBHOOK_SECRET="your_shopify_webhook_secret"
SHOPIFY_WEBHOOK_SECRET_ALTERNATE=""
SHOPIFY_PRICE_VARIANT_MAP='{"34.99":"46894961131773","39.99":"46894955430141","44.99":"47252443595005","59.99":"47252443529469","69":"47252443627773","69.99":"46996713341181","89.99":"47252443660541","119.99":"47252443562237","0.55":"47252443693309"}'
SHOPIFY_REQUIRE_EMAIL_MATCH="true"
SHOPIFY_REQUIRE_TOTAL_MATCH="false"
SHOPIFY_TOTAL_TOLERANCE="0.01"
SHOPIFY_MATCH_WINDOW_MINUTES="60"
AIRTABLE_TOKEN="your_new_airtable_personal_access_token"
AIRTABLE_BASE_ID="your_airtable_base_id"
AIRTABLE_TABLE="Orders"
CART_RECOVERY_DELAY_MINUTES="10"
CRON_SECRET="use-a-random-string-at-least-16-characters"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your_cloudinary_cloud_name"
CLOUDINARY_API_KEY="your_cloudinary_api_key"
CLOUDINARY_API_SECRET="your_cloudinary_api_secret"
DATABASE_URL="your_database_url"
NEXTAUTH_SECRET="your_nextauth_secret"
FORMBOLD_FORM_ID="your_formbold_form_id"
```

`ADMIN_EMAILS` accepts a comma-separated list. Those addresses can request a passwordless sign-in link at `/admin/login` and access the order dashboard at `/admin/dashboard`. The email server variables must be configured for delivery.

### Shopify checkout and cart recovery

The local checkout creates a pending order with the buyer's email and cart, then redirects to a prefilled Shopify checkout. Run `npm run db:push` after changing the order schema.

Create Shopify webhooks for `orders/create` and `orders/paid` pointing to:

```text
https://your-site.example/api/shopify/webhook
```

The webhook verifies `X-Shopify-Hmac-Sha256`, matches the pending order by its `woo_order_id` checkout attribute, and falls back to email, IP, and total within `SHOPIFY_MATCH_WINDOW_MINUTES`. It accepts `orders/paid`, plus paid or authorized `orders/create` events, and copies Shopify customer, delivery, and payment metadata onto the local order. Paid notifications are idempotent and are sent only after payment is verified.

### Airtable shipping sync

Orders are sent to the existing Airtable table when their status becomes `PROCESSING`, whether that happens from a Shopify paid webhook or from the admin dashboard. The sync creates one record per order item using the same columns as the former WooCommerce plugin.

No Airtable schema change is required. The existing fields are used: `Order ID`, `Product`, `Image`, `Quantity`, `Customer Name`, `Phone Number`, `Address`, `Status`, `Size`, `Name`, and `Number`. The personal access token needs record write access to the selected base.

Run `npm run db:push` against each environment after pulling this change so the database has the Airtable sync tracking columns.

To send the optional one-time abandoned-cart reminder, schedule an authenticated GET request to `/api/shopify/recover-carts` every 5–10 minutes with this header:

```text
Authorization: Bearer <CRON_SECRET>
```

On Vercel Pro or Enterprise this can be configured as a cron path with a `*/5 * * * *` schedule. Vercel Hobby only supports daily cron execution, so use an external scheduler if a 5–10 minute reminder is required. The endpoint only emails customers who explicitly selected the reminder checkbox and skips checkouts already marked paid.

> ⚠️ **Important:** Replace the placeholder values with your actual API keys and credentials. Never commit your `.env` file to version control to protect sensitive data.

---

## 📦 Installation Steps

Follow these steps to get the project running locally:

1. **Install project dependencies:**

   ```bash
   npm install
   ```

2. **Generate the Prisma client (for database access):**

   ```bash
   npx prisma generate
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

Once the server is running, you can access your local store at: [http://localhost:3000](http://localhost:3000)

---

## ☁️ Deployment on Vercel

Deploy your 2tskitsfootball store in minutes using [Vercel](https://vercel.com):

1. **Push your code to GitHub** (or another supported Git provider like GitLab or Bitbucket).

2. **Log in to [Vercel](https://vercel.com)** and click “Import Project.”

3. **Connect your Git repository**, then:

   * Select **Next.js** as the framework preset.
   * Add all required environment variables from your `.env` file under the "Environment Variables" section.
   * For your database, use a cloud service like [Neon](https://neon.tech) and provide the connection string in `DATABASE_URL`.

4. **Click "Deploy"** — Vercel will handle the rest, including continuous deployment on every push to your main branch.

5. After deployment, you’ll receive a Vercel-hosted URL. You can also [add a custom domain](https://vercel.com/docs/concepts/projects/domains) if needed.

---

## 🔌 Required Third-Party Services

To enable full functionality, set up the following services and add the relevant credentials to your `.env` file:

1. **[Neon](https://neon.tech)** — PostgreSQL database with serverless autoscaling.
2. **[Cloudinary](https://cloudinary.com)** — Image storage, optimization, and delivery.
3. **[Stripe](https://stripe.com)** — Payment processing and checkout.
4. **[Algolia](https://www.algolia.com)** — Lightning-fast search powered by AI.
5. **[Resend](https://resend.com)** — Transactional email delivery via SMTP or API.
6. **[GitHub OAuth](https://github.com/settings/developers)** / [Google OAuth](https://console.cloud.google.com/apis/credentials)\*\* — Enable social login functionality.
7. **[Formbold](https://formbold.com)** — Simple form backend for contact forms and submissions.

---

## 📚 Additional Documentation

Explore our full documentation for deeper integration guidance:

* [Database Integration](https://2tskitsfootball.dev/docs/database)
* [Authentication](https://2tskitsfootball.dev/docs/authentication)
* [Payment Gateways](https://2tskitsfootball.dev/docs/stripe)
* [Algolia - AI-Powered Search](https://2tskitsfootball.dev/docs/algolia)
* [Cloudinary - Image Hosting](https://2tskitsfootball.dev/docs/cloudinary)
* [Email - Transactional/SMTP](https://2tskitsfootball.dev/docs/email)
* [Admin Access](https://2tskitsfootball.dev/docs/admin-access)

---

Need help? Feel free to reach out or open an issue on the [GitHub repository](https://github.com/2tskitsfootball/2tskitsfootball-lite). Happy coding! 🎉

## Update Logs

Version 1.4.0 - Enhancements - [Mar 16, 2026]

- upgrade dependencies, refactor Prisma configuration, apply consistent image styling
# doscamis-next
