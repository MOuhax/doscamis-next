import { NextResponse } from "next/server";
import { getHomepageCollections } from "@/get-api-data/product";

// Suggestions for searches that find nothing: the homepage's best sellers, loaded only when needed
export async function GET() {
  try {
    const { collections } = await getHomepageCollections();
    const products = collections.find(({ slug }) => slug === "popular")?.products ?? [];
    return NextResponse.json(
      products.map(({ id, title, slug, price, discountedPrice, quantity, image }) => ({
        objectID: id, title, slug, price, discountedPrice, quantity, image,
      })),
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } },
    );
  } catch (error) {
    console.error("Popular products unavailable", error);
    return NextResponse.json([], { status: 503 });
  }
}
