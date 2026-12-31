"use client";

import Image from "next/image";
import { useLocale } from "use-intl";
import { Link, useCatalogue, useCopy, usePrice } from "@/i18n/client";
import { useMemo, useRef, useState } from "react";
import { ArrowRightIcon, ChevronDownIcon } from "@/assets/icons";
import type { CartItem } from "@/redux/features/cart-slice";
import { useCart } from "@/hooks/useCart";
import { checkoutTracking } from "@/lib/checkoutTracking";
import { trackGAEvent } from "@/lib/ga";
import { getPatchAddonTotal, getPromotionDiscount, getShippingTotal, getShirtSubtotal } from "@/lib/commerce";

const fieldClass =
  "mt-2 block w-full scroll-mt-28 rounded-lg border border-gray-5 bg-white px-3.5 text-base font-normal text-ink placeholder:text-gray-6 focus:border-ink focus:ring-1 focus:ring-ink";

const paymentMethods = [
  { src: "/images/payment/payment-01.svg", alt: "Visa" },
  { src: "/images/payment/payment-03.svg", alt: "Mastercard" },
  { src: "/images/payment/payment-02.svg", alt: "PayPal" },
  { src: "/images/payment/payment-04.svg", alt: "Apple Pay" },
];

function itemImage(item: CartItem | undefined) {
  return item?.image || item?.imgs?.previews?.[0] || "/images/no-image.svg";
}

export default function CheckoutPage() {
  const copy = useCopy();
  const locale = useLocale();
  const formatPrice = usePrice();
  const catalogue = useCatalogue();
  const { cartDetails, totalPrice, cartCount } = useCart();
  const items = useMemo(() => Object.values(cartDetails ?? {}), [cartDetails]);
  const [showItems, setShowItems] = useState(false);
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const checkoutToken = useRef<string | null>(null);

  const discount = getPromotionDiscount(items);
  const shirtSubtotal = getShirtSubtotal(items);
  const patchTotal = getPatchAddonTotal(items);
  const discountedSubtotal = Math.max(0, totalPrice - discount);
  const shipping = getShippingTotal(discountedSubtotal);
  const total = discountedSubtotal + shipping;

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!cartCount) {
      setError(copy.checkoutEmptyCartError);
      return;
    }

    try {
      setPlacingOrder(true);
      checkoutToken.current ??= crypto.randomUUID();
      const response = await fetch("/api/shopify/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          notes,
          locale,
          items,
          checkoutToken: checkoutToken.current,
          ...checkoutTracking(),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || copy.checkoutStartError);
        setPlacingOrder(false);
        return;
      }
      trackGAEvent("begin_checkout", {
        currency: "EUR",
        value: total,
        items: items.map((item) => ({
          item_id: String(item.productId ?? item.id),
          item_name: item.name || item.title || "Product",
          price: item.price,
          quantity: item.quantity,
        })),
      });
      window.location.assign(result.checkoutUrl);
    } catch {
      setError(copy.checkoutStartError);
      setPlacingOrder(false);
    }
  }

  if (!cartCount) {
    return (
      <main className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-8">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-coral/10 text-3xl text-coral">✓</div>
          <h1 className="mt-6 font-display text-3xl font-bold text-charcoal">{copy.yourCartIsEmpty}</h1>
          <p className="mt-3 text-gray-6">{copy.checkoutEmptyText}</p>
          <Link href="/shop" className="mt-7 inline-flex bg-coral px-9 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-coral-dark">
            {copy.checkoutBackToShop}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-white pb-12 pt-3 text-ink max-sm:[@media(max-height:700px)]:pt-0 sm:py-10 lg:bg-gray-1">
      <form
        onSubmit={placeOrder}
        className="mx-auto grid max-w-xl gap-4 px-4 max-sm:[@media(max-height:700px)]:gap-2 sm:px-8 lg:max-w-6xl lg:grid-cols-[1.2fr_1fr] lg:gap-6"
      >
        <div className="flex items-center justify-between gap-2 lg:col-span-2">
          <h1 className="flex items-center gap-2 font-display text-lg font-bold tracking-tight min-[360px]:text-xl sm:text-3xl">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="size-5 shrink-0 sm:size-6"
            >
              <rect x="4" y="10" width="16" height="11" rx="2" />
              <path d="M7 10V7a5 5 0 0 1 10 0v3M12 14v3" />
            </svg>
            {copy.checkoutSecure}
          </h1>
          <Link
            href="/cart"
            className="inline-flex min-h-11 shrink-0 items-center text-xs font-semibold underline underline-offset-4 min-[360px]:text-sm"
          >
            {copy.checkoutEditCart}
          </Link>
        </div>

        <aside
          className="min-w-0 self-start rounded-xl border border-gray-3 bg-gray-1 lg:col-start-2 lg:row-start-2 lg:bg-white lg:p-7"
          aria-label={copy.checkoutYourOrder}
        >
          <button
            type="button"
            aria-expanded={showItems}
            aria-controls="order-details"
            onClick={() => setShowItems(!showItems)}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-left min-[360px]:gap-4 min-[360px]:p-4 lg:hidden"
          >
            <span className="relative size-11 shrink-0 rounded-md border border-gray-3 bg-white min-[360px]:size-12">
              <Image src={itemImage(items[0])} alt="" fill sizes="48px" className="object-contain p-1" />
              <span className="absolute -right-1.5 -top-1.5 min-w-5 rounded-full bg-ink px-1 text-center text-xs font-semibold leading-5 text-white">
                {cartCount}
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1 text-sm font-bold min-[360px]:text-base">
                {copy.checkoutYourOrder}
                <ChevronDownIcon aria-hidden="true" className={showItems ? "rotate-180" : ""} />
              </span>
              <span className="block text-xs font-medium text-[#116b42] min-[360px]:text-sm">
                {shipping === 0 ? copy.freeShipping : `${copy.shipping} ${formatPrice(shipping)}`}
              </span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block text-xs text-slate">{copy.total}</span>
              <span className="block font-display text-lg font-bold min-[360px]:text-xl">{formatPrice(total)}</span>
            </span>
          </button>
          {discount > 0 && !showItems && (
            <div className="flex justify-between gap-2 border-t border-gray-3 px-4 py-2 text-sm font-medium text-[#116b42] max-sm:[@media(max-height:700px)]:py-1 lg:hidden">
              <span>{copy.promotionDiscount}</span>
              <span>−{formatPrice(discount)}</span>
            </div>
          )}
          <h2 className="mb-4 hidden font-display text-xl font-bold lg:block">{copy.checkoutYourOrder}</h2>
          <div id="order-details" className={`${showItems ? "block" : "hidden"} px-4 pb-4 lg:block lg:p-0`}>
            <div className="divide-y divide-gray-3 border-y border-gray-3">
              {items.map((item) => {
                const options = [item.size, item.color].filter((value): value is string => !!value).map(catalogue);
                const details = [...options, item.attribute?.name, item.attribute?.number].filter(Boolean).join(" / ");
                const shirtPrice = item.basePrice ?? item.price;
                const patchPrice = Math.max(0, item.price - shirtPrice);
                return (
                  <div key={item.id} className="flex gap-3 py-4">
                    <div className="relative size-14 shrink-0 rounded-md border border-gray-3 bg-white">
                      <Image src={itemImage(item)} alt="" fill sizes="56px" className="object-contain p-1" />
                      <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-charcoal text-[10px] text-white">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 wrap-anywhere">
                      <p className="text-sm font-semibold text-charcoal">{catalogue(item.name || item.title || "")}</p>
                      {details && <p className="mt-1 text-xs text-slate">{details}</p>}
                      {item.patches && item.patches.length > 0 && (
                        <div className="mt-1.5 text-xs leading-5 text-slate">
                          <p>{copy.checkoutPatchAddon}: {item.patches.map((patch) => catalogue(patch.label)).join(", ")}</p>
                          <p className="font-medium text-ink">
                            +{formatPrice(patchPrice)} {copy.perShirtAlt}
                          </p>
                        </div>
                      )}
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-charcoal">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                );
              })}
            </div>

            <dl className="space-y-2.5 pt-4 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-slate">{copy.shirts}</dt>
                <dd className="font-semibold text-charcoal">{formatPrice(shirtSubtotal)}</dd>
              </div>
              {patchTotal > 0 && (
                <div className="flex justify-between gap-2">
                  <dt className="text-slate">{copy.checkoutPatchAddon}</dt>
                  <dd className="font-semibold text-charcoal">{formatPrice(patchTotal)}</dd>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between gap-2 text-[#116b42]">
                  <dt>{copy.promotionDiscount}</dt>
                  <dd>−{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <dt className="text-slate">{copy.shipping}</dt>
                <dd className="font-semibold text-charcoal">
                  {shipping === 0 ? copy.checkoutFree : formatPrice(shipping)}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-gray-3 pt-3 text-base">
                <dt className="font-bold text-charcoal">{copy.total}</dt>
                <dd className="font-display text-xl font-bold text-ink">{formatPrice(total)}</dd>
              </div>
            </dl>
          </div>
        </aside>

        <div className="min-w-0 self-start lg:col-start-1 lg:row-start-2 lg:rounded-xl lg:border lg:border-gray-3 lg:bg-white lg:p-8">
          <label className="block text-sm font-semibold">
            {copy.emailAddress}
            <input
              className={`${fieldClass} h-[52px]`}
              type="email"
              autoComplete="email"
              required
              placeholder={copy.exampleEmail}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <details className="group mt-1">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-medium text-slate [&::-webkit-details-marker]:hidden">
              <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" className="size-4">
                <path d="M2 8h12" />
                <path className="group-open:hidden" d="M8 2v12" />
              </svg>
              {copy.checkoutOrderNotes}
            </summary>
            <textarea
              aria-label={copy.checkoutOrderNotes}
              className={`${fieldClass} mb-3 min-h-20 resize-y py-3 sm:min-h-24`}
              rows={2}
              maxLength={255}
              placeholder={copy.checkoutOrderNotesPlaceholder}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </details>

          {error && (
            <p role="alert" className="my-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-500">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={placingOrder}
            className="mt-3 flex min-h-14 w-full items-center justify-center gap-3 rounded-lg bg-ink px-4 py-3 text-base font-bold text-white transition-colors hover:bg-charcoal max-sm:[@media(max-height:700px)]:mt-1 max-sm:[@media(max-height:700px)]:min-h-12 disabled:cursor-wait disabled:opacity-70"
          >
            {placingOrder ? copy.checkoutOpeningShopify : copy.checkoutContinueToPayment}
            {!placingOrder && <ArrowRightIcon aria-hidden="true" className="size-5" />}
          </button>
          <p className="mx-auto mt-3 max-w-xs text-balance text-center text-sm leading-5 text-slate">
            {copy.checkoutShopifyNote}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {paymentMethods.map((method) => (
              <div
                key={method.alt}
                className="flex h-8 w-12 items-center justify-center rounded border border-gray-3 px-1.5"
              >
                <Image src={method.src} alt={method.alt} width={42} height={18} className="max-h-4 w-auto" />
              </div>
            ))}
          </div>
        </div>
      </form>
    </main>
  );
}
