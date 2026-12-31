"use client";
import { useState } from "react";
import { fixCase } from "@/lib/productSeo";
import { useListingAnalytics, type Listing } from "./useListingAnalytics";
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
  listing?: Listing;
  priority?: boolean;
};

const ProductItem = ({ item, fallbackImage, listing, priority = false }: Props) => {
  const copy = useCopy();
  const formatPrice = usePrice();
  const catalogue = useCatalogue();
  const { ref, onSelect } = useListingAnalytics(item, listing);
  const title = catalogue(listing ? fixCase(item.title) : item.title);
  const { image: productImage } = item;
  const [failedImage, setFailedImage] = useState<string>();
  const [failedHover, setFailedHover] = useState<string>();
  const fallback = failedImage === productImage ? fallbackImage : undefined;
  const hoverImage = !listing && !fallback && failedHover !== item.hoverImage && item.hoverImage;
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
    <article ref={ref} data-product={item.id} className={`group font-product ${listing ? "flex h-full flex-col" : ""}`}>
      <div className={`relative overflow-hidden border border-[#e5e7eb] ${listing ? "rounded-xl" : ""}`}>
        <Link
          href={`/products/${item.slug}`}
          onClick={onSelect}
          className={`relative flex items-center justify-center ${listing ? "aspect-square" : "aspect-[4/5]"}`}
        >
          <Image
            src={fallback || productImage}
            priority={priority}
            onError={fallbackImage && !fallback ? () => setFailedImage(productImage) : undefined}
            alt={title || copy.product}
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

        {!listing && <span className="absolute left-1 top-1 z-10 bg-[#0f1f39] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-white">
          {/* Phones: the full label runs into the right-hand badge */}
          {copy.christmas}<span className="hidden text-[#73d5fc] sm:inline"> {copy.special}</span>
        </span>}

        {/* Stock/Discount badge - top right */}
        {item.quantity < 1 ? (
          <span className="absolute right-1.5 top-1.5 z-10 rounded bg-[#000] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
            {copy.soldOut}
          </span>
        ) : listing ? null : hasDiscount ? (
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

      <div className={listing ? "mt-2 flex flex-1 flex-col" : "mt-2.5"}>
        <h3 className="line-clamp-2 text-[13px] font-bold leading-[1.4] text-[#000]">
          <Link href={`/products/${item.slug}`} onClick={onSelect} className="hover:text-[#dc2626]">
            {title}
          </Link>
        </h3>
        <div className={`flex items-baseline gap-2 ${listing ? "mt-auto pt-1" : "mt-1.5"}`}>
          <span className="text-[14px] font-semibold text-[#dc2626]">
            {formatPrice(currentPrice)}
          </span>
          {hasDiscount && (
            <span className="text-[12px] text-[#98a2b3] line-through">
              {formatPrice(item.price)}
            </span>
          )}
        </div>
        {listing && item.quantity > 0 && !/giacca|pantaloncin|training short|tracksuit|tuta|windbreaker|chaqueta|cortavientos|pantalón corto|chándal/i.test(item.title) && (
          <p className="mt-0.5 text-[11px] leading-4 text-slate">{copy.freeShirtPrinting}</p>
        )}
      </div>
    </article>
  );
};

export default ProductItem;
