/** @type {import('next').NextConfig} */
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
            value: "max-age=31536000; includeSubDomains",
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
