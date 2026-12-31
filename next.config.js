/** @type {import('next').NextConfig} */

const productRedirects = require("./src/data/product-redirects.json");

const isDev = process.env.NODE_ENV !== "production";

// Content Security Policy for production
// (dev skips upgrade-insecure-requests so a phone on the LAN can load the http dev server)
// Allows: self, Google Analytics/GTM, Meta Pixel, TikTok Pixel, Stripe, Algolia, Cloudinary, Google Fonts
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://js.stripe.com https://cdn.jsdelivr.net https://connect.facebook.net https://analytics.tiktok.com https://*.tiktok.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' data: https://fonts.gstatic.com;
  img-src 'self' data: blob: https: http:;
  connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://*.algolia.net https://*.algolianet.com https://api.stripe.com https://vitals.vercel-insights.com https://region1.google-analytics.com https://www.facebook.com https://connect.facebook.net https://analytics.tiktok.com https://*.tiktok.com;
  frame-src 'self' https://js.stripe.com https://hooks.stripe.com;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'self';
  ${isDev ? "" : "upgrade-insecure-requests;"}
`.replace(/\n/g, " ").trim();

const nextConfig = {
  reactStrictMode: false,
  // Let phones on the local network load dev-server scripts (next dev only)
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.local"],
  // Security headers for SEO and security
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: ContentSecurityPolicy,
          },
        ],
      },
    ];
  },
  images: {
    // Serve existing image URLs without a Cloudflare Images subscription.
    unoptimized: process.env.DOSCAMIS_WORKERS_BUILD === "1",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "2tskitsofficial.com",
        pathname: "/**",
      },
    ],
  },
  redirects: async () => {
    return [
      { source: "/en/czech", destination: "/en/europe", permanent: true },
      // Keep the default trailing-slash redirect for every path except the
      // PostHog proxy (skipTrailingSlashRedirect disables Next's built-in one).
      { source: "/:path((?!ingest(?:/|$)).+)/", destination: "/:path", permanent: true },
      {
        source: "/admin",
        destination: "/admin/dashboard",
        permanent: true,
      },
      // Legacy WooCommerce URLs still indexed by Google. Product slugs were
      // kept during the migration, so they map 1:1 onto the new routes.
      { source: "/product/:slug/feed", destination: "/products/:slug", permanent: true },
      { source: "/product/:slug", destination: "/products/:slug", permanent: true },
      { source: "/product-category/shop", destination: "/shop", permanent: true },
      { source: "/product-category/shop/page/:n", destination: "/shop", permanent: true },
      { source: "/product-category/shop/:slug", destination: "/categories/:slug", permanent: true },
      { source: "/product-category/shop/:slug/page/:n", destination: "/categories/:slug", permanent: true },
      { source: "/product-category/serie-a-2", destination: "/categories/serie-a", permanent: true },
      { source: "/product-category/2tskits-x-brands", destination: "/shop", permanent: true },
      { source: "/product-category/:slug/page/:n", destination: "/categories/:slug", permanent: true },
      { source: "/product-category/:slug", destination: "/categories/:slug", permanent: true },
      { source: "/contatti", destination: "/contact", permanent: true },
      { source: "/blog/player-version-vs-replica-differenze", destination: "/blog/player-version-vs-fan-version-differenze", permanent: true },
      { source: "/gdpr-compliance", destination: "/conformita-gdpr", permanent: true },
      // Legacy Shopify URLs
      { source: "/pages/contact-us", destination: "/contact", permanent: true },
      { source: "/policies/contact-information", destination: "/contact", permanent: true },
      { source: "/pages/about-us", destination: "/chi-siamo", permanent: true },
      { source: "/pages/track-order", destination: "/order-tracking", permanent: true },
      { source: "/account/register", destination: "/signup", permanent: true },
      // Duplicate products merged into one, or removed (scripts/merge-duplicate-products.ts).
      // `to` is a product slug, or a site path for products with no equivalent
      ...productRedirects.map(({ from, to }) => ({
        source: `/products/${from}`,
        destination: to.startsWith("/") ? to : `/products/${to}`,
        permanent: true,
      })),
    ];
  },
  // Rewrite old WordPress spam paths to 410 Gone endpoint
  // This helps Google de-index hacked content faster
  rewrites: async () => {
    return {
      beforeFiles: [
        // WordPress core paths
        { source: "/wp-content/:path*", destination: "/api/gone" },
        { source: "/wp-admin/:path*", destination: "/api/gone" },
        { source: "/wp-includes/:path*", destination: "/api/gone" },
        { source: "/wp-json/:path*", destination: "/api/gone" },
        { source: "/xmlrpc.php", destination: "/api/gone" },
        { source: "/wp-login.php", destination: "/api/gone" },
        { source: "/wp-cron.php", destination: "/api/gone" },
        // Injected spam collections and WooCommerce archives with no equivalent
        { source: "/collections/:path*", destination: "/api/gone" },
        { source: "/size/:path*", destination: "/api/gone" },
        { source: "/category/:path*", destination: "/api/gone" },
        { source: "/shop/pg/:path*", destination: "/api/gone" },
        { source: "/2025", destination: "/api/gone" },
        { source: "/airwallex_payment_method_all", destination: "/api/gone" },
        { source: "/:dir/peri_index.xml", destination: "/api/gone" },
      ],
      afterFiles: [
        // PostHog reverse proxy (US cloud) — keeps analytics first-party
        { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
        { source: "/ingest/array/:path*", destination: "https://us-assets.i.posthog.com/array/:path*" },
        { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
      ],
      fallback: [],
    };
  },
  // Required for PostHog's /ingest proxy (API paths end with a slash)
  skipTrailingSlashRedirect: true,
  experimental: {
    ...(process.env.DOSCAMIS_WORKERS_BUILD === "1" ? { cpus: 2 } : {}),
    globalNotFound: true,
    serverActions: {
      bodySizeLimit: "3mb",
    },
  },
};

module.exports = nextConfig;
