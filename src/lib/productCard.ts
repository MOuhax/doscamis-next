import { isKidsProduct, KIDS_CATEGORY_SLUG } from "../utils/kids";
import { sortNewestFirst } from "./shopOrder";
import type { Product } from "@/types/product";

type CardSource = Pick<
  Product,
  "id" | "slug" | "title" | "price" | "discountedPrice" | "quantity" | "reviews" | "productVariants"
> & {
  productImages?: { url: string }[];
};

// Share the same image and wishlist selection across home, shop and collections.
// Discard the full gallery, variant matrix and descriptions before hydration.
export function productCard(product: CardSource) {
  const variant =
    product.productVariants.find((v) => v.isDefault) ??
    product.productVariants.find((v) => v.image) ??
    product.productVariants[0];
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    price: product.price,
    discountedPrice: product.discountedPrice,
    quantity: product.quantity,
    reviews: product.reviews,
    image: product.productImages?.[0]?.url || variant?.image || "/images/no-image.svg",
    hoverImage: product.productImages?.[1]?.url,
    color: variant?.color || "",
  };
}

export type ProductCard = ReturnType<typeof productCard>;
export type ShopProduct = ProductCard & {
  categorySlug: string | null;
  sizes: string[];
  rank: number;
};

type ListingSource = CardSource & {
  createdAt: Date;
  category?: { slug: string } | null;
};

// Match the size choices in ProductDetails. Older kids imports have placeholder
// sizes in their variants. Youth shirts in league categories use their own sizes.
function listingSizes(product: ListingSource): string[] {
  if (product.category?.slug === KIDS_CATEGORY_SLUG || product.category?.slug === "kids") {
    return ["16", "18", "20", "22", "24", "26", "28"];
  }
  const sizes = product.productVariants.map(v => v.size).filter(size => size && size.toLowerCase() !== "default");
  return sizes.length ? [...new Set(sizes)] : ["S", "M", "L", "XL", "XXL"];
}

// The input is already in popularity order. Send only the secondary sort
// position, never the order counts or the underlying sales scores.
export function shopCards(products: ListingSource[]): ShopProduct[] {
  const newest = new Map(sortNewestFirst(products).map((product, index) => [product.id, index]));
  return products.map(product => ({
    ...productCard(product),
    categorySlug: isKidsProduct(product) ? KIDS_CATEGORY_SLUG : product.category?.slug ?? null,
    rank: newest.get(product.id)!,
    sizes: listingSizes(product),
  }));
}
