"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/hooks/useCart";
import EmptyCart from "./EmptyCart";
import SingleItem from "./SingleItem";
import { formatPrice } from "@/utils/formatePrice";
import { useRouter } from "next/navigation";
import { getPatchAddonTotal, getPromotionDiscount } from "@/lib/commerce";
import { BLACK_FRIDAY_TIERS, getBlackFridayTierStatus, shirtsLabel } from "@/lib/blackFriday";
import { usePromotionCountdown } from "@/hooks/usePromotionCountdown";

const pad = (value: number) => String(value).padStart(2, "0");

const CartSidebarModal = () => {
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
  const handleCheckout = () => {
    router.push("/checkout");
    handleCartClick();
  };

  const items = Object.values(cartDetails ?? {});
  const patchTotal = getPatchAddonTotal(items);
  const discount = getPromotionDiscount(items);
  const { activeTier, nextTier, missing } = getBlackFridayTierStatus(cartCount);
  const { days, hours, minutes, seconds } = usePromotionCountdown();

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
            aria-label="Chiudi carrello"
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-coral/20 flex items-center justify-center text-coral transition-all duration-200 hover:bg-coral hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Title */}
          <h2 className="text-2xl font-bold font-display text-ink">Carrello</h2>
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
          {/* Black Friday offer */}
          {cartCount > 0 && (
            <div className="mb-4 rounded-lg bg-[#0f1a12] p-3 text-white">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-extrabold uppercase tracking-[0.06em]">
                  Black <span className="text-[#c6f432]">Friday</span>
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/70">
                  Termina tra{" "}
                  <span className="tabular-nums text-white">
                    {days}g {pad(hours)}:{pad(minutes)}:{pad(seconds)}
                  </span>
                </p>
              </div>
              <ul className="mt-2 grid grid-cols-3 gap-1.5 text-center">
                {BLACK_FRIDAY_TIERS.map((tier) => {
                  const isActive = activeTier?.take === tier.take;
                  return (
                    <li
                      key={tier.take}
                      className={`rounded px-1 py-1.5 text-[10px] font-bold uppercase leading-tight ${isActive ? "bg-[#c6f432] text-[#0f1a12]" : "bg-white/[0.06]"}`}
                    >
                      {tier.take} <span className={isActive ? "" : "text-[#c6f432]"}>paghi {tier.pay}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-[12.5px] leading-snug">
                {nextTier ? (
                  <>
                    Aggiungi ancora <strong className="text-[#c6f432]">{shirtsLabel(missing)}</strong> e ne paghi solo {nextTier.pay} su {nextTier.take}.
                  </>
                ) : (
                  <>✓ Hai lo sconto massimo: prendi 7, paghi 4.</>
                )}
              </p>
              <p className="mt-1 text-[11px] text-white/70">
                <span aria-hidden="true">🎁</span> In regalo il portachiavi della tua squadra
              </p>
            </div>
          )}

          {/* Totals */}
          {cartCount > 0 && (
            <dl className="mb-4 space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-slate">
                <dt>Subtotale</dt>
                <dd>{formatPrice(totalPrice)}</dd>
              </div>
              {patchTotal > 0 && (
                <div className="flex items-center justify-between text-xs text-slate">
                  <dt>di cui patch</dt>
                  <dd>{formatPrice(patchTotal)}</dd>
                </div>
              )}
              {discount > 0 && (
                <div className="flex items-center justify-between font-semibold text-green">
                  <dt>Sconto Black Friday</dt>
                  <dd>−{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between pt-1">
                <dt className="font-semibold text-ink">Totale</dt>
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
              Vedi Carrello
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
