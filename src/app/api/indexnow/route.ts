import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prismaDB";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://2tskitsofficial.com";
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || "2tskits-indexnow-key";

// GET: Return the IndexNow key for verification
export async function GET() {
  return new NextResponse(INDEXNOW_KEY, {
    headers: { "Content-Type": "text/plain" },
  });
}

// POST: Submit URLs to IndexNow (Bing, Yandex, etc.)
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const expectedAuth = process.env.INDEXNOW_AUTH_SECRET;

    // Simple auth check for manual triggers
    if (expectedAuth && authHeader !== `Bearer ${expectedAuth}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    let urlsToSubmit: string[] = [];

    if (body.urls && Array.isArray(body.urls)) {
      // Submit specific URLs
      urlsToSubmit = body.urls;
    } else if (body.type === "all" || body.type === "sitemap") {
      // Submit all product and category URLs
      const [products, categories] = await Promise.all([
        prisma.product.findMany({
          where: { isActive: true },
          select: { slug: true },
        }),
        prisma.category.findMany({
          select: { slug: true },
        }),
      ]);

      urlsToSubmit = [
        SITE_URL,
        `${SITE_URL}/shop`,
        `${SITE_URL}/categories`,
        ...categories.map((c) => `${SITE_URL}/categories/${c.slug}`),
        ...products.map((p) => `${SITE_URL}/products/${p.slug}`),
      ];
    } else {
      return NextResponse.json(
        { error: "Provide 'urls' array or 'type': 'all'" },
        { status: 400 }
      );
    }

    // IndexNow API allows max 10,000 URLs per request
    const batches = [];
    for (let i = 0; i < urlsToSubmit.length; i += 10000) {
      batches.push(urlsToSubmit.slice(i, i + 10000));
    }

    const results = [];
    for (const batch of batches) {
      const indexNowPayload = {
        host: new URL(SITE_URL).hostname,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList: batch,
      };

      const response = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(indexNowPayload),
      });

      results.push({
        submitted: batch.length,
        status: response.status,
        ok: response.ok,
      });
    }

    return NextResponse.json({
      success: true,
      totalUrls: urlsToSubmit.length,
      batches: results,
    });
  } catch (error) {
    console.error("IndexNow error:", error);
    return NextResponse.json(
      { error: "Failed to submit to IndexNow" },
      { status: 500 }
    );
  }
}
