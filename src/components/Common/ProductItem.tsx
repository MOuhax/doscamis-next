"use client";
import { addItemToWishlist } from "@/redux/features/wishlist-slice";
import { AppDispatch } from "@/redux/store";
import { Product } from "@/types/product";
import { calculateDiscountPercentage } from "@/utils/calculateDiscountPercentage";
import { formatPrice } from "@/utils/formatePrice";
import Image from "next/image";
import Link from "next/link";
import { useDispatch } from "react-redux";
import WishlistButton from "../Wishlist/AddWishlistButton";

type Props = {
  bgClr?: string;
  item: Product;
};

const PLACEHOLDER_IMAGE = "/images/no-image.svg";

const ProductItem = ({ item, bgClr = "[#FFF]" }: Props) => {
  // Find default variant, or fall back to first variant with an image
  const defaultVariant = item?.productVariants?.find(
    (variant) => variant.isDefault
  ) || item?.productVariants?.find(
    (variant) => variant.image && variant.image.length > 0
  ) || item?.productVariants?.[0];

  // Get valid image URL: prioritize productImages (gallery), fall back to variant image
  const productImage = item?.productImages?.[0]?.url
    || (defaultVariant?.image && defaultVariant.image.length > 0 ? defaultVariant.image : null)
    || PLACEHOLDER_IMAGE;
  const hoverImage = item?.productImages?.[1]?.url;
  const dispatch = useDispatch<AppDispatch>();

  const handleItemToWishList = () => {
    dispatch(
      addItemToWishlist({
        id: item.id,
        title: item.title,
        slug: item.slug,
        image: productImage,
        price: item.discountedPrice ? item.discountedPrice : item.price,
        quantity: item.quantity,
        color: defaultVariant?.color || "",
      })
    );
  };

  return (
    <div className="group">
      <div
        className={`relative  overflow-hidden border border-gray-3 flex items-center justify-center rounded-xl bg-${bgClr} mb-4`}
      >
        <Link
          href={`/products/${item.slug}`}
          className="block w-full"
        >
          <Image
            src={productImage}
            alt={item.title || "product-image"}
            width={250}
            height={250}
            className={`mx-auto aspect-square h-auto w-full max-w-[240px] object-contain transition-all duration-300 ${
              hoverImage ? "group-hover:scale-[1.02] group-hover:opacity-0" : "group-hover:scale-[1.04]"
            }`}
          />
          {hoverImage && (
            <Image
              src={hoverImage}
              alt=""
              width={250}
              height={250}
              className="pointer-events-none absolute inset-0 m-auto aspect-square h-auto w-full max-w-[240px] object-contain opacity-0 transition-all duration-300 group-hover:scale-[1.02] group-hover:opacity-100"
            />
          )}
        </Link>
        {/* BUY 2 GET 3 badge - top left */}
        <div className="absolute top-1 left-1">
          <span className="px-2 py-1  text-xs font-md text-white bg-[#000] rounded-medium uppercase">
            Buy 2 Get 3
          </span>
        </div>

        {/* Discount/Stock badge - top right */}
        <div className="absolute top-2 right-2">
          {item.quantity < 1 ? (
            <span className="px-2 py-1 text-xs font-medium text-white bg-red-500 rounded-full">
              Out of Stock
            </span>
          ) : item?.discountedPrice && item?.discountedPrice > 0 ? (
            <span className="px-2 py-1 text-xs font-medium text-white rounded-full bg-blue">
              {calculateDiscountPercentage(item.discountedPrice, item.price)}%
              OFF
            </span>
          ) : null}
        </div>

        {/* Wishlist button on hover */}
        <div className="absolute right-2 bottom-2 translate-y-full opacity-0 ease-linear duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <WishlistButton
            item={item}
            handleItemToWishList={handleItemToWishList}
          />
        </div>
      </div>

      <h3 className="font-semibold text-dark ease-out text-base duration-200 hover:text-blue mb-1.5 line-clamp-1">
        <Link
          href={`/products/${item.slug}`}
        >
          {" "}
          {item.title}{" "}
        </Link>
      </h3>

      <span className="flex items-center gap-2 text-base font-medium">
        {item.discountedPrice && (
          <span className="line-through text-dark-4">
            {formatPrice(item.price)}
          </span>
        )}
        <span className="text-dark">
          {formatPrice(item.discountedPrice || item.price)}
        </span>
      </span>
    </div>
  );
};

export default ProductItem;
