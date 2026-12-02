"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import { formatPrice } from "@/utils/formatePrice";
import { getPromotionDiscount } from "@/lib/commerce";
import { BLACK_FRIDAY_TIERS, getBlackFridayTierStatus, shirtsLabel } from "@/lib/blackFriday";
import { usePromotionCountdown } from "@/hooks/usePromotionCountdown";
import { generateEventId, sendServerEvent } from "@/lib/meta-pixel";

const STORAGE_KEY = "2tskits_exit_popup_shown";
const POPUP_COOLDOWN_HOURS = 24;

export default function ExitIntentPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { cartCount, cartDetails, totalPrice } = useCart();

  const items = Object.values(cartDetails ?? {});
  const firstItem = items[0];
  const discount = getPromotionDiscount(items);
  const { activeTier, nextTier, missing } = getBlackFridayTierStatus(cartCount);
  const { days, hours, minutes, seconds } = usePromotionCountdown();
  const pad = (value: number) => String(value).padStart(2, "0");

  const shouldShowPopup = useCallback(() => {
    // Don't show if no items in cart
    if (cartCount === 0) return false;

    // Don't show on checkout page (they're already converting)
    if (typeof window !== "undefined" && window.location.pathname === "/checkout") {
      return false;
    }

    // Check cooldown
    const lastShown = localStorage.getItem(STORAGE_KEY);
    if (lastShown) {
      const hoursSince = (Date.now() - parseInt(lastShown)) / (1000 * 60 * 60);
      if (hoursSince < POPUP_COOLDOWN_HOURS) return false;
    }

    return true;
  }, [cartCount]);

  const closePopup = useCallback(() => {
    setIsVisible(false);
    localStorage.setItem(STORAGE_KEY, Date.now().toString());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    // Track the email capture (pixel + CAPI, same eventID for dedup)
    const leadData = {
      content_name: "Exit Intent Popup",
      content_category: "Cart Recovery",
      value: totalPrice,
      currency: "EUR",
    };
    const leadEventId = generateEventId();
    if (typeof window !== "undefined" && typeof window.fbq === "function") {
      window.fbq("track", "Lead", leadData, { eventID: leadEventId });
    }
    sendServerEvent("Lead", leadEventId, leadData);

    // Store email for potential recovery
    try {
      await fetch("/api/exit-intent-capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          cartItems: items.map((item) => ({
            id: item.id,
            name: item.name || item.title,
            price: item.price,
            quantity: item.quantity,
          })),
          cartTotal: totalPrice,
        }),
      });
    } catch (error) {
      console.error("Failed to capture exit intent email:", error);
    }

    setSubmitted(true);
    setTimeout(closePopup, 3000);
  };

  useEffect(() => {
    let triggered = false;

    const handleMouseLeave = (e: MouseEvent) => {
      // Only trigger when mouse leaves through the top of the viewport
      if (e.clientY <= 0 && !triggered && shouldShowPopup()) {
        triggered = true;
        setIsVisible(true);

        // Track popup view (using direct fbq for custom event)
        if (typeof window.fbq === "function") {
          window.fbq("trackCustom", "ExitIntentPopupShown", {
            content_name: "Exit Intent Popup",
            value: totalPrice,
            currency: "EUR",
          });
        }
      }
    };

    // Also trigger on back button / page unload for mobile
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!triggered && shouldShowPopup() && cartCount > 0) {
        // Can't show popup here, but we can try to capture attention
        e.preventDefault();
        e.returnValue = "";
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [shouldShowPopup, totalPrice, cartCount]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePopup();
    };

    if (isVisible) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isVisible, closePopup]);

  if (!isVisible) return null;

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) closePopup();
      }}
    >
      <div className="relative w-full max-w-lg animate-[slideUp_0.3s_ease-out] rounded-2xl bg-white shadow-2xl">
        {/* Close button */}
        <button
          onClick={closePopup}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-700"
          aria-label="Chiudi"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Content */}
        <div className="p-4">
          {!submitted ? (
            <>
              {/* Header */}
              <div className="mb-4 text-center">
               
                <h2 className="text-2xl font-bold text-[#000] sm:text-3xl">
                  Aspetta! Non andare via
                </h2>
                <p className="mt-2 text-[#6b7280]">
                  Hai ancora {cartCount} {cartCount === 1 ? "articolo" : "articoli"} nel carrello
                </p>
              </div>

              {/* Cart preview */}
              {firstItem && (
                <div className="mb-4 flex items-center gap-4 rounded-xl bg-gray-50 p-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white">
                    <Image
                      src={firstItem.image || "/images/no-image.svg"}
                      alt={firstItem.name || "Product"}
                      fill
                      className="object-contain p-1"
                    />
                    {cartCount > 1 && (
                      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#dc2626] text-[10px] font-bold text-white">
                        +{cartCount - 1}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#000]">
                      {firstItem.name || firstItem.title}
                    </p>
                    <p className="mt-1 text-sm text-[#6b7280]">
                      Totale:{" "}
                      {discount > 0 && <span className="mr-1 line-through">{formatPrice(totalPrice)}</span>}
                      <span className="font-bold text-[#dc2626]">{formatPrice(totalPrice - discount)}</span>
                    </p>
                  </div>
                </div>
              )}

              {/* Black Friday offer */}
              <div className="mb-4 rounded-xl bg-[#0f1a12] p-4 text-white">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[13px] font-extrabold uppercase tracking-[0.06em]">
                    Black <span className="text-[#c6f432]">Friday</span> prorogato
                  </p>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-white/70">
                    Termina tra{" "}
                    <span className="tabular-nums text-white">
                      {days}g {pad(hours)}:{pad(minutes)}:{pad(seconds)}
                    </span>
                  </p>
                </div>
                <ul className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {BLACK_FRIDAY_TIERS.map((tier) => {
                    const isActive = activeTier?.take === tier.take;
                    return (
                      <li
                        key={tier.take}
                        className={`rounded-md px-1 py-2 text-[11px] font-bold uppercase leading-tight ${isActive ? "bg-[#c6f432] text-[#0f1a12]" : "bg-white/[0.06]"}`}
                      >
                        Prendi {tier.take}
                        <br />
                        <span className={isActive ? "" : "text-[#c6f432]"}>paghi {tier.pay}</span>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 text-[13px] leading-snug">
                  {discount > 0 && (
                    <>Stai risparmiando <strong className="text-[#c6f432]">{formatPrice(discount)}</strong>. </>
                  )}
                  {nextTier ? (
                    <>
                      Aggiungi ancora <strong className="text-[#c6f432]">{shirtsLabel(missing)}</strong> e ne paghi solo {nextTier.pay} su {nextTier.take}.
                    </>
                  ) : (
                    <>Hai lo sconto massimo: prendi 7, paghi 4.</>
                  )}
                </p>
                <p className="mt-1.5 text-[12px] text-white/70">
                  <span aria-hidden="true">🎁</span> In regalo il portachiavi della tua squadra
                </p>
              </div>

              {/* Email capture form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#000]">
                    Inserisci la tua email per salvare il carrello
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tuaemail@esempio.com"
                    className="h-12 w-full rounded-lg border border-gray-300 px-4 text-sm outline-none transition focus:border-[#dc2626] focus:ring-2 focus:ring-[#dc2626]/20"
                  />
                </div>

                <button
                  type="submit"
                  className="h-12 w-full rounded-lg bg-[#dc2626] font-semibold uppercase tracking-wider text-white transition hover:bg-[#be123c]"
                >
                  Salva il mio carrello
                </button>
              </form>

              {/* Direct checkout link */}
              <div className="mt-4 text-center">
                <Link
                  href="/checkout"
                  onClick={closePopup}
                  className="inline-flex items-center gap-2 font-semibold text-[#000] underline underline-offset-4 transition hover:text-[#dc2626]"
                >
                  Vai direttamente al checkout →
                </Link>
              </div>

              {/* Trust badges */}
              <div className="mt-4 flex items-center justify-center gap-4 border-t border-gray-100 pt-4 text-xs text-[#6b7280]">
                <span className="flex items-center gap-1">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Pagamento sicuro
                </span>
                <span className="flex items-center gap-1">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  Reso entro 14 giorni
                </span>
              </div>
            </>
          ) : (
            /* Success state */
            <div className="py-8 text-center">
              <span className="mb-4 inline-block text-5xl">✅</span>
              <h2 className="text-2xl font-bold text-[#000]">Carrello salvato!</h2>
              <p className="mt-2 text-[#6b7280]">
                Ti invieremo un promemoria a <strong>{email}</strong>
              </p>
              <Link
                href="/checkout"
                onClick={closePopup}
                className="mt-6 inline-flex h-12 items-center justify-center rounded-lg bg-[#dc2626] px-8 font-semibold text-white transition hover:bg-[#be123c]"
              >
                Completa l&apos;ordine ora
              </Link>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
}
