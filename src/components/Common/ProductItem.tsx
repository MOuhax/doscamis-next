"use client";
import { useState } from "react";
import { Link, usePrice, useCopy, useCatalogue } from "@/i18n/client";
import { addItemToWishlist } from "@/redux/features/wishlist-slice";
import { AppDispatch } from "@/redux/store";
import type { ProductCard } from "@/lib/productCard";
import { formatSeason, getCurrentSeason, getSeason } from "@/utils/season";
import Image from "next/image";
import { useDispatch } from "react-redux";
import WishlistButton from "../Wishlist/AddWishlistButton";

type Props = {
  item: ProductCard;
  fallbackImage?: string;
};

const ProductItem = ({ item, fallbackImage }: Props) => {
  const copy = useCopy();
  const formatPrice = usePrice();
  const catalogue = useCatalogue();
  const { image: productImage } = item;
  const [failedImage, setFailedImage] = useState<string>();
  const [failedHover, setFailedHover] = useState<string>();
  const fallback = failedImage === productImage ? fallbackImage : undefined;
  const hoverImage = !fallback && failedHover !== item.hoverImage && item.hoverImage;
  const dispatch = useDispatch<AppDispatch>();

  const currentPrice = item.discountedPrice ?? item.price;
  const hasDiscount = item.discountedPrice && item.discountedPrice < item.price;
  const currentSeason = getCurrentSeason();
  const isNewSeason = getSeason(item.title) === currentSeason;

  const handleItemToWishList = () => {
    dispatch(
      addItemToWishlist({
        id: item.id,
        title: item.title,
        slug: item.slug,
        image: productImage,
        price: currentPrice,
        quantity: item.quantity,
        color: item.color,
      })
    );
  };

  return (
    <article className="group font-product">
      <div className="relative overflow-hidden border border-[#e5e7eb]">
        <Link
          href={`/products/${item.slug}`}
          className="relative flex aspect-[4/5] items-center justify-center"
        >
          <Image
            src={fallback || productImage}
            onError={fallbackImage && !fallback ? () => setFailedImage(productImage) : undefined}
            alt={catalogue(item.title) || "product-image"}
            fill
            sizes="(max-width: 639px) 45vw, (max-width: 1023px) 28vw, 22vw"
            className={`object-contain ${fallback?.startsWith("/images/clubs/") ? "p-[22%]" : "p-2"} transition-all duration-300 ${
              hoverImage ? "group-hover:opacity-0" : "group-hover:scale-[1.03]"
            }`}
          />
          {hoverImage && (
            <Image
              src={hoverImage}
              onError={fallbackImage ? () => setFailedHover(hoverImage) : undefined}
              alt=""
              fill
              sizes="(max-width: 639px) 45vw, (max-width: 1023px) 28vw, 22vw"
              className="pointer-events-none object-contain p-2 opacity-0 transition-all duration-300 group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Saldi badge - top left */}
        <span className="absolute left-1 top-1 z-10 bg-[#0f1f39] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-white">
          {/* Phones: the full label runs into the right-hand badge */}
          {copy.christmas}<span className="hidden text-[#73d5fc] sm:inline"> {copy.special}</span>
        </span>

        {/* Stock/Discount badge - top right */}
        {item.quantity < 1 ? (
          <span className="absolute right-1.5 top-1.5 z-10 rounded bg-[#000] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {copy.soldOut}
          </span>
        ) : hasDiscount ? (
          <span className="absolute right-1 top-1 z-10 bg-[#dc2626] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-white">
            {copy.sale}
          </span>
        ) : isNewSeason ? (
          <span className="absolute right-1 top-1 z-10 border border-[#000] bg-white px-1.5 py-0.5 text-[8px] uppercase tracking-wide text-[#000]">
            <span className="hidden sm:inline">{copy.new} </span>
            {formatSeason(currentSeason)}
          </span>
        ) : null}

        {/* Wishlist button */}
        <div className="absolute bottom-1.5 right-1.5">
          <WishlistButton
            item={item}
            handleItemToWishList={handleItemToWishList}
          />
        </div>
      </div>

      <div className="mt-2.5">
        <h3 className="line-clamp-2 text-[13px] font-bold leading-[1.4] text-[#000]">
          <Link href={`/products/${item.slug}`} className="hover:text-[#dc2626]">
            {catalogue(item.title)}
          </Link>
        </h3>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-[14px] font-semibold text-[#dc2626]">
            {formatPrice(currentPrice)}
          </span>
          {hasDiscount && (
            <span className="text-[12px] text-[#98a2b3] line-through">
              {formatPrice(item.price)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductItem;
