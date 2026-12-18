"use client";
import { Link, usePrice, useCopy, useCatalogue } from "@/i18n/client";

import Image from "next/image";
import { useDispatch } from "react-redux";
import {
  removeAllItemsFromWishlist,
  removeItemFromWishlist,
} from "@/redux/features/wishlist-slice";
import { AppDispatch, useAppSelector } from "@/redux/store";
import type { WishlistItem } from "@/types/wishlistItem";

function HeartIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-8 w-8">
      <path
        d="M20.8 4.7a5.5 5.5 0 00-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 00-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 00-.1-7.8z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RemoveIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

function EmptyWishlist() {
  const copy = useCopy();
  return (
    <section className="border border-gray-3 px-6 py-16 text-center sm:py-20">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#dc2626]/10 text-[#dc2626]">
        <HeartIcon />
      </div>
      <h1 className="font-display text-2xl font-semibold text-[#000]">{copy.yourWishlistIsEmpty}</h1>
      <p className="mx-auto mt-2 max-w-md text-[#667085]">
        {copy.saveYourFavouriteProductsAndComeBackToTh}
      </p>
      <Link
        href="/shop"
        className="mt-7 inline-flex bg-[#000] px-9 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#dc2626]"
      >
        {copy.browseProducts}
      </Link>
    </section>
  );
}

function WishlistRow({ item }: { item: WishlistItem }) {
  const copy = useCopy();
  const catalogue = useCatalogue();
  const formatPrice = usePrice();
  const dispatch = useDispatch<AppDispatch>();
  const isAvailable = item.quantity > 0;

  return (
    <article className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-4 border-b border-gray-3 py-5 lg:grid-cols-[minmax(360px,1.8fr)_0.55fr_0.58fr_0.85fr] lg:items-center">
      <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
        <button
          type="button"
          onClick={() => dispatch(removeItemFromWishlist(item.id))}
          aria-label={`${copy.removeItem} – ${catalogue(item.title)}`}
          className="shrink-0 text-gray-6 transition-colors hover:text-[#dc2626]"
        >
          <RemoveIcon />
        </button>

        <Link
          href={`/products/${item.slug}`}
          className="relative h-20 w-[68px] shrink-0 overflow-hidden bg-gray-1 sm:h-[92px] sm:w-20"
        >
          <Image
            src={item.image || "/images/no-image.svg"}
            alt={catalogue(item.title)}
            fill
            sizes="96px"
            className="object-contain p-1.5"
          />
        </Link>

        <div className="min-w-0">
          <Link
            href={`/products/${item.slug}`}
            className="line-clamp-2 text-[15px] font-medium text-[#000] transition-colors hover:text-[#dc2626] sm:text-base"
          >
            {catalogue(item.title)}
          </Link>
          {item.color && (
            <p className="mt-1.5 text-xs text-[#667085]">
              {copy.colour} <span className="text-[#475467]">{catalogue(item.color)}</span>
            </p>
          )}
        </div>
      </div>

      <p className="text-right text-[15px] font-medium text-[#000] lg:text-left lg:text-base">
        {formatPrice(item.price)}
      </p>

      <div className="col-span-2 flex items-center justify-between pl-10 sm:pl-11 lg:col-span-1 lg:pl-0">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#667085] lg:hidden">
          {copy.status}
        </span>
        <span
          className={`inline-flex items-center gap-2 text-sm font-medium ${
            isAvailable ? "text-green-600" : "text-red-500"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${isAvailable ? "bg-green-600" : "bg-red-500"}`} />
          {isAvailable ? copy.inStock : copy.soldOut}
        </span>
      </div>

      <div className="col-span-2 pl-10 sm:pl-11 lg:col-span-1 lg:pl-0 lg:text-right">
        <Link
          href={`/products/${item.slug}`}
          className={`inline-flex w-full items-center justify-center px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors sm:w-auto ${
            isAvailable
              ? "bg-[#000] text-white hover:bg-[#dc2626]"
              : "cursor-not-allowed bg-gray-300 text-gray-500"
          }`}
        >
          {copy.selectSize}
        </Link>
      </div>
    </article>
  );
}

export default function WishlistPage() {
  const copy = useCopy();
  const dispatch = useDispatch<AppDispatch>();
  const items = useAppSelector((state) => state.wishlistReducer.items);

  return (
    <main className="bg-white py-10 sm:py-12 lg:py-14">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        {items.length === 0 ? (
          <EmptyWishlist />
        ) : (
          <section aria-labelledby="wishlist-heading">
            <div className="mb-8 flex flex-col gap-5 border-b border-gray-3 pb-7 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#dc2626]">{copy.savedForLater}</p>
                <h1 id="wishlist-heading" className="font-display text-3xl font-semibold text-[#000] sm:text-4xl">
                  {copy.myWishlist}
                </h1>
                <p className="mt-2 text-sm text-[#667085]">
                  {items.length} {items.length === 1 ? copy.savedProduct : copy.savedProducts}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => dispatch(removeAllItemsFromWishlist())}
                  className="border border-gray-3 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#667085] transition-colors hover:border-[#000] hover:text-[#000]"
                >
                  {copy.clearWishlist}
                </button>
              </div>
            </div>

            <div className="hidden grid-cols-[minmax(360px,1.8fr)_0.55fr_0.58fr_0.85fr] border-b border-gray-3 pb-3.5 lg:grid">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000]">{copy.product}</span>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000]">{copy.price}</span>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#000]">{copy.status}</span>
              <span className="sr-only">{copy.action}</span>
            </div>

            <div>{items.map((item) => <WishlistRow key={item.id} item={item} />)}</div>

            <div className="mt-8 flex justify-center sm:justify-start">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#000] transition-colors hover:text-[#dc2626]"
              >
                <span aria-hidden="true">←</span> {copy.continueShopping}
              </Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
