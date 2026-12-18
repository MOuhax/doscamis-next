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
