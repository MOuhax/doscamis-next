import { languages } from "@/i18n/routes";
import { MetadataRoute } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prismaDB";
import { SITE_URL } from "@/lib/constants";
import { getAllBlogPosts } from "@/lib/blog";
import { getTeams } from "@/lib/teams";
import { MIN_INDEXABLE_PRODUCTS } from "@/lib/categorySeo";
import { SEASON_COLLECTION } from "@/utils/seasonCollection";
import { SPAIN_COLLECTION } from "@/utils/shopCollections";

// Rebuild hourly so products added in the admin show up without a redeploy
export const revalidate = 3600;

// Fixed date for pages whose content rarely changes: a lastmod that is always "now" is ignored by Google
const STATIC_LASTMOD = new Date("2026-11-16");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!process.env.DATABASE_URL) await connection();
  // Fetch all active products
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: {
      slug: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  // Fetch all categories
  const categories = await prisma.category.findMany({
    select: {
      slug: true,
      updatedAt: true,
      _count: { select: { products: { where: { isActive: true } } } },
    },
    orderBy: { updatedAt: "desc" },
  });

  // Newest product change, used as lastmod for the listing pages
  const latestProductUpdate = products[0]?.updatedAt ?? STATIC_LASTMOD;

  // Static pages with their priorities
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: latestProductUpdate,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/europe`,
      lastModified: latestProductUpdate,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/shop`,
      lastModified: latestProductUpdate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/categories/${SPAIN_COLLECTION}`,
      lastModified: latestProductUpdate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/categories/${SEASON_COLLECTION}`,
      lastModified: latestProductUpdate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/categories`,
      lastModified: latestProductUpdate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: STATIC_LASTMOD,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/chi-siamo`,
      lastModified: STATIC_LASTMOD,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/faq`,
      lastModified: STATIC_LASTMOD,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/order-tracking`,
      lastModified: STATIC_LASTMOD,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/privacy-policy`,
      lastModified: STATIC_LASTMOD,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/conformita-gdpr`,
      lastModified: STATIC_LASTMOD,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/politica-di-spedizione`,
      lastModified: STATIC_LASTMOD,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/resi-e-rimborsi`,
      lastModified: STATIC_LASTMOD,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Category pages
  // Near-empty collections are noindex (see categories/[slug]), so they stay out of the sitemap
  const categoryPages: MetadataRoute.Sitemap = categories
    .filter((category) => category._count.products >= MIN_INDEXABLE_PRODUCTS)
    .map((category) => ({
    url: `${SITE_URL}/categories/${category.slug}`,
    lastModified: category.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // Team pages
  const teams = await getTeams();
  const teamPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/squadre`,
      lastModified: latestProductUpdate,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...teams.map((team) => ({
      url: `${SITE_URL}/squadre/${team.slug}`,
      lastModified: latestProductUpdate,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];

  // Product pages
  const productPages: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${SITE_URL}/products/${product.slug}`,
    lastModified: product.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  // Blog pages
  const blogPosts = getAllBlogPosts();
  const blogPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/blog`,
      lastModified: STATIC_LASTMOD,
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...blogPosts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];

  const pages = [...staticPages, ...categoryPages, ...teamPages, ...productPages];
  const localised = pages.flatMap((entry) => {
    const urls = languages(entry.url);
    const alternates = { languages: urls };
    return [{ ...entry, alternates }, { ...entry, url: urls.en, alternates }];
  });
  return [...localised, ...blogPages];
}
