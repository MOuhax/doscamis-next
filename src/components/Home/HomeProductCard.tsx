import ProductItem from "@/components/Common/ProductItem";
import type { Product } from "@/types/product";

export default function HomeProductCard({ product }: { product: Product }) {
  return <ProductItem item={product} />;
}
