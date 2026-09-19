/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl:
    process.env.SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000",
  // Disabled: Using Next.js App Router sitemap.ts and robots.ts instead
  generateRobotsTxt: false,
  generateIndexSitemap: false,
  exclude: ["*"], // Exclude all - sitemap handled by src/app/sitemap.ts
};
