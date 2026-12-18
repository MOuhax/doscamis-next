"use client";
import { useLocale, useTranslations } from "use-intl";
import { Link, usePrice, useCopy } from "@/i18n/client";
import { useEffect } from "react";
import { useCart } from "@/hooks/useCart";
import EmptyCart from "./EmptyCart";
import SingleItem from "./SingleItem";
import { useRouter } from "next/navigation";
import { localPath, type Locale } from "@/i18n/routes";
import { getPatchAddonTotal, getPromotionDiscount, getPromotionProgress } from "@/lib/commerce";

const CartSidebarModal = () => {
  const copy = useCopy();
  const t = useTranslations();
  const formatPrice = usePrice();
  const {
    cartCount,
    shouldDisplayCart,
    handleCartClick,
    cartDetails,
    totalPrice,
  } = useCart();

  useEffect(() => {
    function handleClickOutside(event: any) {
      if (!event.target.closest(".modal-content")) {
        handleCartClick();
      }
    }

    if (shouldDisplayCart) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [shouldDisplayCart, handleCartClick]);

  const router = useRouter();
  const locale = useLocale() as Locale;
  const handleCheckout = () => {
    router.push(localPath("/checkout", locale));
    handleCartClick();
  };

  const items = Object.values(cartDetails ?? {});
  const patchTotal = getPatchAddonTotal(items);
  const discount = getPromotionDiscount(items);
  const { freeShirtCount, shirtsUntilNextFree } = getPromotionProgress(items);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[9999] bg-ink/60 backdrop-blur-sm transition-opacity duration-300 ${
          shouldDisplayCart ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => handleCartClick()}
      />

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 z-[99999] h-full w-full max-w-[420px] bg-white shadow-2xl transition-transform duration-300 ease-out modal-content flex flex-col ${
          shouldDisplayCart ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="relative flex items-center justify-center px-4 py-2 border-b border-gray-2">
          {/* Close button - coral circle on left */}
          <button
            onClick={() => handleCartClick()}
            aria-label={copy.closeCart}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-coral/20 flex items-center justify-center text-coral transition-all duration-200 hover:bg-coral hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Title */}
          <h2 className="text-2xl font-bold font-display text-ink">{copy.cart}</h2>
        </div>

        {/* Cart Items */}
        <div className="flex-1 px-6 py-6 overflow-y-auto">
          {cartCount ? (
            <div className="divide-y divide-gray-2">
              {Object.values(cartDetails ?? {}).map((item, key) => (
                <SingleItem key={key} item={item} />
              ))}
            </div>
          ) : (
            <EmptyCart />
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-6 bg-mist border-t border-gray-2">
          {/* Promo progress: free shirts earned and how many more for the next one */}
          {cartCount > 0 && (
            <div className="mb-5 text-center">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-coral text-white text-xs font-semibold tracking-wider uppercase mb-2">
                <span>🔥</span>
                <span>{copy.offerApplied}</span>
              </span>
              <p className="text-sm text-slate">
                {t.rich(freeShirtCount > 0 ? "cartNextOffer" : "cartFirstOffer", {
                  free: freeShirtCount,
                  count: shirtsUntilNextFree,
                  strong: (text) => <span className="font-semibold text-coral">{text}</span>,
                })}
              </p>
            </div>
          )}

          {/* Totals */}
          {cartCount > 0 && (
            <dl className="mb-4 space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-slate">
                <dt>{copy.subtotal}</dt>
                <dd>{formatPrice(totalPrice)}</dd>
              </div>
              {patchTotal > 0 && (
                <div className="flex items-center justify-between text-xs text-slate">
                  <dt>{copy.includingPatches}</dt>
                  <dd>{formatPrice(patchTotal)}</dd>
                </div>
              )}
              {discount > 0 && (
                <div className="flex items-center justify-between font-semibold text-green">
                  <dt>{copy.christmasDiscount}</dt>
                  <dd>−{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between pt-1">
                <dt className="font-semibold text-ink">{copy.total}</dt>
                <dd className="text-lg font-bold font-display text-ink">{formatPrice(totalPrice - discount)}</dd>
              </div>
            </dl>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            <Link
              onClick={() => handleCartClick()}
              href="/cart"
              className="flex items-center justify-center w-full px-6 py-3.5 text-sm font-semibold tracking-wider uppercase transition-all duration-200 bg-gray-2 text-ink rounded-lg hover:bg-gray-3"
            >
              {copy.viewCart}
            </Link>

            <button
              onClick={() => handleCheckout()}
              disabled={!cartCount}
              className="flex items-center justify-center w-full px-6 py-3.5 text-sm font-semibold tracking-wider uppercase text-white transition-all duration-200 rounded-lg bg-coral hover:bg-coral-dark disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Checkout
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CartSidebarModal;
