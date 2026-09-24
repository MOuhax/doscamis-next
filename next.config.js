/** @type {import('next').NextConfig} */

// Content Security Policy for production
// Allows: self, Google Analytics/GTM, Stripe, Algolia, Cloudinary, Google Fonts
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://js.stripe.com https://cdn.jsdelivr.net;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' data: https://fonts.gstatic.com;
  img-src 'self' data: blob: https: http:;
  connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://*.algolia.net https://*.algolianet.com https://api.stripe.com https://vitals.vercel-insights.com https://region1.google-analytics.com;
  frame-src 'self' https://js.stripe.com https://hooks.stripe.com;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'self';
  upgrade-insecure-requests;
`.replace(/\n/g, " ").trim();

const nextConfig = {
  reactStrictMode: false,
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
      {
        source: "/admin",
        destination: "/admin/dashboard",
        permanent: true,
      },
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
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "3mb",
    },
  },
};

module.exports = nextConfig;
