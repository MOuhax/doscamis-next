import type { Product } from "@/types/product";
import { formatPrice } from "@/utils/formatePrice";
import Image from "next/image";
import Link from "next/link";

const PLACEHOLDER_IMAGE = "/images/no-image.svg";

export default function HomeProductCard({ product }: { product: Product }) {
  const variant =
    product.productVariants.find((item) => item.isDefault) ??
    product.productVariants.find((item) => item.image) ??
    product.productVariants[0];
  // Prioritize productImages (gallery), fall back to variant image
  const image = product.productImages?.[0]?.url || variant?.image || PLACEHOLDER_IMAGE;
  const hoverImage = product.productImages?.[1]?.url;

  return (
    <article className="group min-w-0">
      <Link
        href={`/products/${product.slug}`}
        className="relative flex aspect-[4/5] items-center justify-center overflow-hidden border border-[#dedede] bg-[#fff]"
      >
        {product.quantity < 1 && (
          <span className="absolute right-2 top-2 z-10 bg-black px-2 py-1 text-[9px] font-bold uppercase text-white">
            Sold out
          </span>
        )}
        <Image
          src={image}
          alt={product.title}
          fill
          sizes="(max-width: 639px) 45vw, (max-width: 1023px) 28vw, 15vw"
          className={`object-contain p-0 transition-all duration-300 ${
            hoverImage ? "group-hover:scale-[1.02] group-hover:opacity-0" : "group-hover:scale-[1.04]"
          }`}
        />
        {hoverImage && (
          <Image
            src={hoverImage}
            alt=""
            fill
            sizes="(max-width: 639px) 45vw, (max-width: 1023px) 28vw, 15vw"
            className="pointer-events-none object-contain p-0 opacity-0 transition-all duration-300 group-hover:scale-[1.02] group-hover:opacity-100"
          />
        )}
      </Link>
      <h3 className="mt-3 line-clamp-2 min-h-10 text-sm font-bold leading-5 text-black">
        <Link href={`/products/${product.slug}`} className="hover:underline">
          {product.title}
        </Link>
      </h3>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className="text-black">{formatPrice(product.discountedPrice ?? product.price)}</span>
        {product.discountedPrice && (
          <span className="text-[#888] line-through">{formatPrice(product.price)}</span>
        )}
      </div>
    </article>
  );
}
