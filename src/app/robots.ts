import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Main crawlers (Googlebot, Bingbot, etc.)
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/*", "/api/*", "/order-received", "/checkout", "/cart"],
      },
      // AI SEARCH bots - ALLOWED for citations in AI-generated answers
      // GPTBot & ChatGPT-User: ChatGPT web search citations
      // ClaudeBot & anthropic-ai: Claude web search citations
      // PerplexityBot: Perplexity citations (allowed by default via *)
      // Bingbot: Microsoft Copilot (allowed by default via *)

      // AI TRAINING-ONLY bots - BLOCKED (no search benefit, only training)
      {
        userAgent: "Google-Extended",
        disallow: ["/"], // Gemini training only; does NOT affect Google Search or AI Overviews
      },
      {
        userAgent: "CCBot",
        disallow: ["/"], // Common Crawl - training datasets only
      },
      {
        userAgent: "Bytespider",
        disallow: ["/"], // ByteDance/TikTok - training only
      },
      {
        userAgent: "Amazonbot",
        disallow: ["/"], // Amazon Alexa training
      },
      {
        userAgent: "Diffbot",
        disallow: ["/"], // Web scraping for AI training
      },
      {
        userAgent: "Omgilibot",
        disallow: ["/"], // Data mining
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
