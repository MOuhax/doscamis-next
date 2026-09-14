"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { useCart } from "@/hooks/useCart";
import { getPromotionDiscount, getShippingTotal } from "@/lib/commerce";
import { formatPrice } from "@/utils/formatePrice";

const fieldClass =
  "mt-2 h-12 w-full rounded-none border border-gray-3 bg-white px-4 text-sm text-charcoal outline-none transition focus:border-coral focus:ring-1 focus:ring-coral";

const paymentMethods = [
  { src: "/images/payment/payment-01.svg", alt: "Visa" },
  { src: "/images/payment/payment-03.svg", alt: "Mastercard" },
  { src: "/images/payment/payment-02.svg", alt: "PayPal" },
  { src: "/images/payment/payment-04.svg", alt: "Apple Pay" },
];

type CheckoutForm = {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  apartment: string;
  city: string;
  country: string;
  postcode: string;
  phone: string;
  notes: string;
};

const initialForm: CheckoutForm = {
  email: "",
  firstName: "",
  lastName: "",
  address: "",
  apartment: "",
  city: "",
  country: "Morocco",
  postcode: "",
  phone: "",
  notes: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { cartDetails, totalPrice, cartCount, clearCart } = useCart();
  const items = useMemo(() => Object.values(cartDetails ?? {}), [cartDetails]);
  const [form, setForm] = useState(initialForm);
  const [payment, setPayment] = useState("cash");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const checkoutToken = useRef<string | null>(null);

  const discount = getPromotionDiscount(items);
  const discountedSubtotal = Math.max(0, totalPrice - discount);
  const shipping = getShippingTotal(discountedSubtotal);
  const total = discountedSubtotal + shipping;

  function updateField(name: keyof CheckoutForm, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!cartCount) {
      setError("Your cart is empty. Add a product before checking out.");
      return;
    }
    if (!acceptedTerms) {
      setError("Please accept the terms and conditions to place your order.");
      return;
    }

    try {
      setPlacingOrder(true);
      checkoutToken.current ??= crypto.randomUUID();
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, payment, items, checkoutToken: checkoutToken.current }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We could not place your order.");

      try {
        localStorage.setItem("2tskits-last-order", JSON.stringify({
          orderNumber: result.orderNumber,
          createdAt: new Date().toISOString(),
          customer: `${form.firstName} ${form.lastName}`.trim(),
          email: form.email,
          payment,
          total: result.total,
          items,
        }));
      } catch {
        // The database is the source of truth; this cache only supports the confirmation page.
      }
      clearCart();
      router.push(`/order-received?order=${encodeURIComponent(result.orderNumber)}&total=${encodeURIComponent(Number(result.total).toFixed(2))}`);
    } catch (orderError) {
      setError(orderError instanceof Error ? orderError.message : "We could not place your order. Please try again.");
      setPlacingOrder(false);
    }
  }

  if (!cartCount) {
    return (
      <main className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-8">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-coral/10 text-3xl text-coral">✓</div>
          <h1 className="mt-6 font-display text-3xl font-bold text-charcoal">Your cart is empty</h1>
          <p className="mt-3 text-gray-6">You need at least one item before you can continue to checkout.</p>
          <Link href="/shop" className="mt-7 inline-flex bg-coral px-9 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-coral-dark">
            Return to shop
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-gray-1 py-10 sm:py-14">
      <form onSubmit={placeOrder} className="mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.8fr)] xl:px-0">
        <section className="bg-white p-6 sm:p-9" aria-labelledby="billing-title">
          <div className="mb-8 flex items-end justify-between gap-4 border-b border-gray-3 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral">Secure checkout</p>
              <h1 id="billing-title" className="mt-2 font-display text-3xl font-bold text-charcoal">Billing & delivery</h1>
            </div>
            <Link href="/cart" className="text-sm font-semibold text-charcoal underline underline-offset-4">Edit cart</Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium text-charcoal sm:col-span-2">Email address *
              <input className={fieldClass} type="email" autoComplete="email" required value={form.email} onChange={(e) => updateField("email", e.target.value)} />
            </label>
            <label className="text-sm font-medium text-charcoal">First name *
              <input className={fieldClass} autoComplete="given-name" required value={form.firstName} onChange={(e) => updateField("firstName", e.target.value)} />
            </label>
            <label className="text-sm font-medium text-charcoal">Last name *
              <input className={fieldClass} autoComplete="family-name" required value={form.lastName} onChange={(e) => updateField("lastName", e.target.value)} />
            </label>
            <label className="text-sm font-medium text-charcoal sm:col-span-2">Street address *
              <input className={fieldClass} autoComplete="street-address" required placeholder="House number and street name" value={form.address} onChange={(e) => updateField("address", e.target.value)} />
            </label>
            <label className="text-sm font-medium text-charcoal sm:col-span-2">Apartment, suite, etc. (optional)
              <input className={fieldClass} value={form.apartment} onChange={(e) => updateField("apartment", e.target.value)} />
            </label>
            <label className="text-sm font-medium text-charcoal">City *
              <input className={fieldClass} autoComplete="address-level2" required value={form.city} onChange={(e) => updateField("city", e.target.value)} />
            </label>
            <label className="text-sm font-medium text-charcoal">Country / Region *
              <select className={fieldClass} value={form.country} onChange={(e) => updateField("country", e.target.value)}>
                <option>Morocco</option><option>France</option><option>Spain</option><option>United Kingdom</option><option>United States</option><option>Other</option>
              </select>
            </label>
            <label className="text-sm font-medium text-charcoal">Postcode *
              <input className={fieldClass} autoComplete="postal-code" required value={form.postcode} onChange={(e) => updateField("postcode", e.target.value)} />
            </label>
            <label className="text-sm font-medium text-charcoal">Phone *
              <input className={fieldClass} type="tel" autoComplete="tel" required value={form.phone} onChange={(e) => updateField("phone", e.target.value)} />
            </label>
            <label className="text-sm font-medium text-charcoal sm:col-span-2">Order notes (optional)
              <textarea className="mt-2 min-h-28 w-full rounded-none border border-gray-3 px-4 py-3 text-sm outline-none focus:border-coral focus:ring-1 focus:ring-coral" placeholder="Delivery instructions or notes about your order" value={form.notes} onChange={(e) => updateField("notes", e.target.value)} />
            </label>
          </div>
        </section>

        <aside className="self-start bg-white p-6 sm:p-8 lg:sticky lg:top-32" aria-labelledby="order-title">
          <h2 id="order-title" className="font-display text-xl font-bold uppercase tracking-[0.12em] text-charcoal">Your order</h2>
          <div className="mt-6 divide-y divide-gray-3 border-y border-gray-3">
            {items.map((item) => {
              const image = item.image || item.imgs?.previews?.[0] || "/images/no-image.svg";
              return (
                <div key={item.id} className="flex gap-4 py-5">
                  <div className="relative size-16 shrink-0 border border-gray-3 bg-gray-1">
                    <Image src={image} alt={item.name} fill sizes="64px" className="object-contain p-1" />
                    <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-charcoal text-[10px] text-white">{item.quantity}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold text-charcoal">{item.name || item.title}</p>
                    {(item.size || item.color) && <p className="mt-1 text-xs text-gray-5">{[item.size, item.color].filter(Boolean).join(" / ")}</p>}
                  </div>
                  <p className="text-sm font-semibold text-charcoal">{formatPrice(item.price * item.quantity)}</p>
                </div>
              );
            })}
          </div>

          <dl className="space-y-4 py-6 text-sm">
            <div className="flex justify-between"><dt className="text-gray-6">Subtotal</dt><dd className="font-semibold text-charcoal">{formatPrice(totalPrice)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-green"><dt>Buy 3 promotion</dt><dd>−{formatPrice(discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-gray-6">Shipping</dt><dd className="font-semibold text-charcoal">{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
            <div className="flex justify-between border-t border-gray-3 pt-5 text-lg"><dt className="font-bold text-charcoal">Total</dt><dd className="font-display text-2xl font-bold text-coral">{formatPrice(total)}</dd></div>
          </dl>

          <fieldset className="border-t border-gray-3 pt-6">
            <legend className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-charcoal">Payment</legend>
            <label className="flex cursor-pointer gap-3 border border-gray-3 p-4">
              <input type="radio" name="payment" value="cash" checked={payment === "cash"} onChange={(e) => setPayment(e.target.value)} className="mt-0.5 text-coral focus:ring-coral" />
              <span><span className="block text-sm font-semibold text-charcoal">Cash on delivery</span><span className="mt-1 block text-xs leading-5 text-gray-6">Pay when your order arrives.</span></span>
            </label>
            <label className="mt-3 flex cursor-pointer gap-3 border border-gray-3 p-4">
              <input type="radio" name="payment" value="bank" checked={payment === "bank"} onChange={(e) => setPayment(e.target.value)} className="mt-0.5 text-coral focus:ring-coral" />
              <span><span className="block text-sm font-semibold text-charcoal">Direct bank transfer</span><span className="mt-1 block text-xs leading-5 text-gray-6">Instructions will be provided after checkout.</span></span>
            </label>
          </fieldset>

          <label className="mt-6 flex items-start gap-3 text-xs leading-5 text-gray-6">
            <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-1 rounded-sm text-coral focus:ring-coral" />
            <span>I have read and agree to the <Link href="/terms-conditions" className="font-semibold text-charcoal underline">terms and conditions</Link>.</span>
          </label>
          {error && <p role="alert" className="mt-4 bg-red-50 px-4 py-3 text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={placingOrder} className="mt-6 w-full bg-coral px-5 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:bg-coral-dark disabled:cursor-not-allowed disabled:opacity-60">{placingOrder ? "Placing order…" : "Place order"}</button>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {paymentMethods.map((method) => <div key={method.alt} className="flex h-8 w-12 items-center justify-center border border-gray-3 px-1.5"><Image src={method.src} alt={method.alt} width={42} height={18} className="max-h-4 w-auto" /></div>)}
          </div>
          <p className="mt-4 text-center text-xs text-gray-5">🔒 Your checkout details are encrypted and protected.</p>
        </aside>
      </form>
    </main>
  );
}
