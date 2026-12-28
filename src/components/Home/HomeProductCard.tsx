import type { ProductCard } from "@/lib/productCard";
import ProductItem from "@/components/Common/ProductItem";

export default function HomeProductCard({ product, shelf, index, priority }: {
  product: ProductCard;
  shelf: string;
  index: number;
  priority: boolean;
}) {
  return <ProductItem item={product} listing={{ id: "home-" + shelf, index }} priority={priority} />;
}
