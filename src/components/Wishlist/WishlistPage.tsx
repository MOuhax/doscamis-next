"use client";

import Image from "next/image";
import Link from "next/link";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { useCart } from "@/hooks/useCart";
import {
  removeAllItemsFromWishlist,
  removeItemFromWishlist,
} from "@/redux/features/wishlist-slice";
import { AppDispatch, useAppSelector } from "@/redux/store";
import type { WishlistItem } from "@/types/wishlistItem";
import { formatPrice } from "@/utils/formatePrice";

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
  return (
    <section className="border border-gray-3 px-6 py-16 text-center sm:py-20">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-coral/10 text-coral">
        <HeartIcon />
      </div>
      <h1 className="font-display text-2xl font-semibold text-charcoal">Your wishlist is empty</h1>
      <p className="mx-auto mt-2 max-w-md text-gray-6">
        Save the products you love and come back to them whenever you&apos;re ready.
      </p>
      <Link
        href="/shop"
        className="mt-7 inline-flex bg-coral px-9 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-coral-dark"
      >
        Explore products
      </Link>
    </section>
  );
}

function WishlistRow({ item }: { item: WishlistItem }) {
  const dispatch = useDispatch<AppDispatch>();
  const { addItem, cartDetails } = useCart();
  const isInCart = Object.values(cartDetails ?? {}).some(
    (cartItem) => String(cartItem.id) === item.id
  );
  const isAvailable = item.quantity > 0;

  const handleAddToCart = () => {
    if (!isAvailable) {
      toast.error("This product is out of stock.");
      return;
    }

    addItem({
      id: item.id,
      productId: item.id,
      name: item.title,
      price: item.price,
      quantity: 1,
      currency: "eur",
      image: item.image || "/images/no-image.svg",
      slug: item.slug,
      availableQuantity: item.quantity,
      color: item.color,
    });
    toast.success("Product added to cart!");
  };

  return (
    <article className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-4 border-b border-gray-3 py-5 lg:grid-cols-[minmax(360px,1.8fr)_0.55fr_0.58fr_0.85fr] lg:items-center">
      <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
        <button
          type="button"
          onClick={() => dispatch(removeItemFromWishlist(item.id))}
          aria-label={`Remove ${item.title} from wishlist`}
          className="shrink-0 text-gray-6 transition-colors hover:text-coral"
        >
          <RemoveIcon />
        </button>

        <Link
          href={`/products/${item.slug}`}
          className="relative h-20 w-[68px] shrink-0 overflow-hidden bg-gray-1 sm:h-[92px] sm:w-20"
        >
          <Image
            src={item.image || "/images/no-image.svg"}
            alt={item.title}
            fill
            sizes="96px"
            className="object-contain p-1.5"
          />
        </Link>

        <div className="min-w-0">
          <Link
            href={`/products/${item.slug}`}
            className="line-clamp-2 text-[15px] font-medium text-charcoal transition-colors hover:text-coral sm:text-base"
          >
            {item.title}
          </Link>
          {item.color && (
            <p className="mt-1.5 text-xs text-gray-5">
              Color: <span className="text-gray-6">{item.color}</span>
            </p>
          )}
        </div>
      </div>

      <p className="text-right text-[15px] font-medium text-charcoal lg:text-left lg:text-base">
        {formatPrice(item.price)}
      </p>

      <div className="col-span-2 flex items-center justify-between pl-10 sm:pl-11 lg:col-span-1 lg:pl-0">
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-6 lg:hidden">
          Status
        </span>
        <span
          className={`inline-flex items-center gap-2 text-sm font-medium ${
            isAvailable ? "text-success-500" : "text-red-500"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${isAvailable ? "bg-success-500" : "bg-red-500"}`} />
          {isAvailable ? "In stock" : "Out of stock"}
        </span>
      </div>

      <div className="col-span-2 pl-10 sm:pl-11 lg:col-span-1 lg:pl-0 lg:text-right">
        {isInCart ? (
          <Link
            href="/cart"
            className="inline-flex w-full items-center justify-center border border-coral px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-coral transition-colors hover:bg-coral hover:text-white sm:w-auto"
          >
            View in cart
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isAvailable}
            className="inline-flex w-full items-center justify-center bg-coral px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-coral-dark disabled:cursor-not-allowed disabled:bg-gray-4 sm:w-auto"
          >
            Add to cart
          </button>
        )}
      </div>
    </article>
  );
}

export default function WishlistPage() {
  const dispatch = useDispatch<AppDispatch>();
  const items = useAppSelector((state) => state.wishlistReducer.items);
  const { addItem, cartDetails } = useCart();
  const availableItems = items.filter(
    (item) =>
      item.quantity > 0 &&
      !Object.values(cartDetails ?? {}).some(
        (cartItem) => String(cartItem.id) === item.id
      )
  );

  const handleAddAllToCart = () => {
    availableItems.forEach((item) =>
      addItem({
        id: item.id,
        productId: item.id,
        name: item.title,
        price: item.price,
        quantity: 1,
        currency: "eur",
        image: item.image || "/images/no-image.svg",
        slug: item.slug,
        availableQuantity: item.quantity,
        color: item.color,
      })
    );
    toast.success(
      `${availableItems.length} ${availableItems.length === 1 ? "product" : "products"} added to cart!`
    );
  };

  return (
    <main className="bg-white py-10 sm:py-12 lg:py-14">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        {items.length === 0 ? (
          <EmptyWishlist />
        ) : (
          <section aria-labelledby="wishlist-heading">
            <div className="mb-8 flex flex-col gap-5 border-b border-gray-3 pb-7 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-coral">Saved for later</p>
                <h1 id="wishlist-heading" className="font-display text-3xl font-semibold text-charcoal sm:text-4xl">
                  My wishlist
                </h1>
                <p className="mt-2 text-sm text-gray-6">
                  {items.length} {items.length === 1 ? "product" : "products"} saved
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => dispatch(removeAllItemsFromWishlist())}
                  className="border border-gray-3 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-gray-6 transition-colors hover:border-charcoal hover:text-charcoal"
                >
                  Clear wishlist
                </button>
                <button
                  type="button"
                  onClick={handleAddAllToCart}
                  disabled={availableItems.length === 0}
                  className="bg-coral px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-coral-dark disabled:cursor-not-allowed disabled:bg-gray-4"
                >
                  Add all to cart
                </button>
              </div>
            </div>

            <div className="hidden grid-cols-[minmax(360px,1.8fr)_0.55fr_0.58fr_0.85fr] border-b border-gray-3 pb-3.5 lg:grid">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal">Product</span>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal">Price</span>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal">Status</span>
              <span className="sr-only">Action</span>
            </div>

            <div>{items.map((item) => <WishlistRow key={item.id} item={item} />)}</div>

            <div className="mt-8 flex justify-center sm:justify-start">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-sm font-semibold text-charcoal transition-colors hover:text-coral"
              >
                <span aria-hidden="true">←</span> Continue shopping
              </Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
