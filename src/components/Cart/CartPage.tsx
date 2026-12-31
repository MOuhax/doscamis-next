"use client";
import { Link as StoreLink, usePrice, useCopy, useCatalogue } from "@/i18n/client";

import { useLocale } from "use-intl";
import Image from "next/image";
import Link from "next/link";
import CartOffer from "./CartOffer";
import { useCart } from "@/hooks/useCart";
import type { CartItem } from "@/redux/features/cart-slice";
import { getPatchAddonTotal, getPromotionDiscount, getShirtSubtotal } from "@/lib/commerce";

const paymentMethods = [
  { src: "/images/payment/payment-01.svg", alt: "Visa", width: 66 },
  { src: "/images/payment/payment-03.svg", alt: "Mastercard", width: 36 },
  { src: "/images/payment/payment-02.svg", alt: "PayPal", width: 24 },
  { src: "/images/payment/payment-04.svg", alt: "Apple Pay", width: 54 },
  { src: "/images/payment/payment-05.svg", alt: "Google Pay", width: 58 },
];

function RemoveIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

// Kids sizes mapping for display

function CartRow({ item }: { item: CartItem }) {
  const spanish = useLocale() === "es";
  const copy = useCopy();
  const formatPrice = usePrice();
  const catalogue = useCatalogue();
  const itemTitle = catalogue(item.name || item.title || "");
  const KIDS_SIZE_LABELS: Record<string, string> = {
    "16": copy.label1634YEARS,
    "18": copy.label1845YEARS,
    "20": copy.label2056YEARS,
    "22": copy.label2267YEARS,
    "24": copy.label2478YEARS,
    "26": copy.label2689YEARS,
    "28": copy.label281013YEARS,
  };

  const { removeItem, incrementItem, decrementItem } = useCart();
  const canIncrement =
    typeof item.availableQuantity !== "number" ||
    item.quantity < item.availableQuantity;
  const image = item.image || item.imgs?.previews?.[0] || "/images/no-image.svg";

  // Format size display (show kids label if applicable)
  const formattedSize = item.size && KIDS_SIZE_LABELS[item.size] ? KIDS_SIZE_LABELS[item.size] : item.size;
  const shirtPrice = item.basePrice ?? item.price;
  const patchPrice = Math.max(0, item.price - shirtPrice);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-4 border-b border-gray-3 py-5 lg:grid-cols-[minmax(310px,1.65fr)_0.55fr_0.72fr_0.65fr] lg:items-center lg:py-5">
      <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
        <button
          type="button"
          onClick={() => removeItem(item.id)}
          aria-label={`${copy.removeItem} · ${itemTitle}`}
          className="shrink-0 text-gray-6 transition-colors hover:text-coral"
        >
          <RemoveIcon />
        </button>

        <StoreLink
          href={item.slug ? `/products/${item.slug}` : "/shop"}
          className="relative h-20 w-[68px] shrink-0 overflow-hidden bg-gray-1 sm:h-[92px] sm:w-20"
        >
          <Image src={image} alt={itemTitle} fill sizes="96px" className="object-contain p-1.5" />
        </StoreLink>

        <div className="min-w-0">
          <StoreLink
            href={item.slug ? `/products/${item.slug}` : "/shop"}
            className="line-clamp-2 text-[15px] font-medium text-charcoal transition-colors hover:text-coral sm:text-base"
          >
            {itemTitle}
            {formattedSize ? ` - ${catalogue(formattedSize)}` : ""}
          </StoreLink>
          {item.color && (
            <p className="mt-1.5 text-xs text-gray-5">
              {copy.colour} <span className="text-gray-6">{catalogue(item.color)}</span>
            </p>
          )}
          {formattedSize && (
            <p className="mt-0.5 text-xs text-gray-5">
              {copy.sizeAlt} <span className="text-gray-6">{catalogue(formattedSize)}</span>
            </p>
          )}
          {/* Customization (name/number) */}
          {item.attribute?.name && (
            <p className="mt-0.5 text-xs text-gray-5">
              {copy.customNameLabel} <span className="text-gray-6 font-medium">{item.attribute.name}</span>
            </p>
          )}
          {item.attribute?.number && (
            <p className="mt-0.5 text-xs text-gray-5">
              {copy.numberAlt} <span className="text-gray-6 font-medium">{item.attribute.number}</span>
            </p>
          )}
          {item.patches && item.patches.length > 0 && (
            <div className="mt-1.5 rounded border border-coral/20 bg-coral/5 px-2.5 py-2 text-xs leading-5 text-gray-6">
              <p><span className="font-semibold text-charcoal">{spanish ? "Parches" : "Patch add-on"}:</span> {item.patches.map((patch) => catalogue(patch.label)).join(", ")}</p>
              <p className="font-medium text-coral">+{formatPrice(patchPrice)} {copy.perShirtAlt}</p>
            </div>
          )}
        </div>
      </div>

      <p className="text-right text-[15px] text-charcoal lg:text-left lg:text-base">
        <span className="block">{formatPrice(shirtPrice)}</span>
        {patchPrice > 0 && <span className="mt-0.5 block text-xs text-gray-5">+ {formatPrice(patchPrice)} {spanish ? "en parches" : "patch"}</span>}
      </p>

      <div className="col-span-2 flex items-center justify-between pl-10 sm:pl-11 lg:col-span-1 lg:pl-0">
        <span className="text-sm font-semibold uppercase tracking-[0.12em] text-gray-6 lg:hidden">
          {copy.quantity}
        </span>
        <div className="grid h-16 w-[104px] grid-cols-[1fr_34px] border border-gray-3 bg-white">
          <span className="row-span-2 flex items-center justify-center text-base text-gray-6">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={() => incrementItem(item.id)}
            disabled={!canIncrement}
            aria-label={`${copy.increaseQuantity} · ${itemTitle}`}
            className="flex items-center justify-center border-l border-b border-gray-3 text-xl font-light text-charcoal hover:bg-gray-1 disabled:cursor-not-allowed disabled:opacity-35"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => decrementItem(item.id)}
            disabled={item.quantity <= 1}
            aria-label={`${copy.decreaseQuantity} · ${itemTitle}`}
            className="flex items-center justify-center border-l border-gray-3 text-xl font-light text-charcoal hover:bg-gray-1 disabled:cursor-not-allowed disabled:opacity-35"
          >
            −
          </button>
        </div>
      </div>

      <div className="col-span-2 flex items-center justify-between pl-10 sm:pl-11 lg:col-span-1 lg:block lg:pl-0 lg:text-right">
        <span className="text-sm font-semibold uppercase tracking-[0.12em] text-gray-6 lg:hidden">
          {copy.subtotal}
        </span>
        <p className="text-base font-semibold text-coral">
          {formatPrice(item.price * item.quantity)}
        </p>
      </div>
    </div>
  );
}

function EmptyCart() {
  const copy = useCopy();
  return (
    <div className="border border-gray-3 px-6 py-16 text-center">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-coral/10 text-coral">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-8 w-8">
          <path d="M3 4h2l2.2 10.1a2 2 0 002 1.6h7.6a2 2 0 002-1.6L20 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="10" cy="20" r="1" fill="currentColor" />
          <circle cx="17" cy="20" r="1" fill="currentColor" />
        </svg>
      </div>
      <h2 className="font-display text-2xl font-semibold text-charcoal">{copy.yourCartIsEmpty}</h2>
      <p className="mx-auto mt-2 max-w-sm text-gray-6">{copy.addYourFavouritesToSeeThemHere}</p>
      <StoreLink href="/shop" className="mt-7 inline-flex bg-coral px-9 py-4 text-sm font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-coral-dark">
        {copy.continueShopping}
      </StoreLink>
    </div>
  );
}

export default function CartPage() {
  const patchLabel = useLocale() === "es" ? "Parches" : "Patch add-on";
  const copy = useCopy();
  const formatPrice = usePrice();
  const { cartDetails, totalPrice, cartCount } = useCart();
  const items = Object.values(cartDetails ?? {});
  const discount = getPromotionDiscount(items);
  const shirtSubtotal = getShirtSubtotal(items);
  const patchTotal = getPatchAddonTotal(items);
  const total = Math.max(0, totalPrice - discount);

  return (
    <main className="bg-white py-10 sm:py-12 lg:py-14">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        {cartCount === 0 ? (
          <EmptyCart />
        ) : (
          <>
            <div className="grid gap-8 xl:grid-cols-[minmax(0,2.05fr)_minmax(370px,1fr)] xl:gap-10">
              <section aria-labelledby="cart-items-heading">
                <CartOffer items={items} className="mb-6 rounded-xl border border-gray-3 p-4 sm:p-5" />
                <h1 id="cart-items-heading" className="sr-only">{copy.cart}</h1>
                <div className="hidden grid-cols-[minmax(310px,1.65fr)_0.55fr_0.72fr_0.65fr] border-b border-gray-3 pb-3.5 lg:grid">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal">{copy.product}</span>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal">{copy.price}</span>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-charcoal">{copy.quantity}</span>
                  <span className="text-right text-xs font-semibold uppercase tracking-[0.14em] text-charcoal">{copy.subtotal}</span>
                </div>

                <div>
                  {items.map((item) => <CartRow key={item.id} item={item} />)}
                </div>

                <div className="mt-8 flex justify-end">
                  <button disabled className="border border-gray-3 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-gray-4 disabled:cursor-not-allowed">
                    {copy.updateCart}
                  </button>
                </div>
              </section>

              <aside className="self-start border-[3px] border-gray-3 p-6 sm:p-8" aria-labelledby="cart-total-heading">
                <h2 id="cart-total-heading" className="font-display text-lg font-semibold uppercase tracking-[0.14em] text-charcoal sm:text-xl">
                  {copy.cartTotal}
                </h2>

                <dl className="mt-7">
                  <div className="flex items-center justify-between gap-5 border-b border-gray-3 pb-6">
                    <dt className="text-base font-semibold text-charcoal">{copy.shirts}</dt>
                    <dd className="text-base font-semibold text-charcoal">{formatPrice(shirtSubtotal)}</dd>
                  </div>
                  {patchTotal > 0 && (
                    <div className="flex items-start justify-between gap-5 border-b border-gray-3 py-6">
                      <dt className="text-base font-semibold text-charcoal">{patchLabel}</dt>
                      <dd className="text-base font-semibold text-charcoal">{formatPrice(patchTotal)}</dd>
                    </div>
                  )}
                  {discount > 0 && (
                    <div className="flex items-center justify-between gap-5 border-b border-gray-3 py-6">
                      <dt className="flex items-center gap-2 text-base font-semibold text-charcoal">
                        <span aria-hidden="true">🎁</span> {copy.blackFridayShirtOffer}
                      </dt>
                      <dd className="text-base text-green">−{formatPrice(discount)}</dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-5 py-6">
                    <dt className="font-display text-xl font-semibold text-charcoal">{copy.total}</dt>
                    <dd className="font-display text-2xl font-bold text-coral">{formatPrice(total)}</dd>
                  </div>
                </dl>

                <StoreLink href="/checkout" className="flex w-full items-center justify-center bg-coral px-5 py-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-coral-dark">
                  {copy.proceedToCheckout}
                </StoreLink>
              </aside>
            </div>

            <div className="mx-auto mt-12 max-w-3xl text-center sm:mt-14">
              <p className="font-display text-lg font-bold uppercase leading-tight text-charcoal underline decoration-2 underline-offset-4 sm:text-2xl">
                {copy.yourBlackFridayShirtDiscountWillAlsoAppl} <span aria-hidden="true">→</span>
              </p>
              <div className="mx-auto mt-6 flex max-w-lg flex-wrap items-center justify-center gap-3.5 border-t border-gray-3 pt-5">
                {paymentMethods.map((method) => (
                  <div key={method.alt} className="flex h-9 min-w-14 items-center justify-center rounded border border-gray-3 bg-white px-2">
                    <Image src={method.src} alt={method.alt} width={method.width} height={22} className="max-h-5 w-auto" />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
