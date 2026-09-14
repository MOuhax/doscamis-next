import type { Metadata } from "next";
import Link from "next/link";
import { formatPrice } from "@/utils/formatePrice";

export const metadata: Metadata = { title: "Order Received", description: "Your 2TSKits order confirmation." };

export default async function Page({ searchParams }: { searchParams: Promise<{ order?: string; total?: string }> }) {
  const params = await searchParams;
  const total = Number(params.total);

  return (
    <main className="bg-gray-1 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-8">
        <section className="bg-white p-7 text-center shadow-1 sm:p-12">
          <div className="mx-auto flex size-18 items-center justify-center rounded-full bg-success-50 text-4xl text-success-500">✓</div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-success-500">Order received</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-charcoal sm:text-4xl">Thank you for your order</h1>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-6">We have received your order. Keep the reference below for your records and watch your inbox for the next update.</p>

          <dl className="mx-auto mt-8 grid max-w-xl gap-px bg-gray-3 text-left sm:grid-cols-2">
            <div className="bg-gray-1 p-5"><dt className="text-xs uppercase tracking-[0.14em] text-gray-5">Order number</dt><dd className="mt-2 font-bold text-charcoal">{params.order || "Pending"}</dd></div>
            <div className="bg-gray-1 p-5"><dt className="text-xs uppercase tracking-[0.14em] text-gray-5">Total</dt><dd className="mt-2 font-bold text-charcoal">{Number.isFinite(total) ? formatPrice(total) : "—"}</dd></div>
            <div className="bg-gray-1 p-5"><dt className="text-xs uppercase tracking-[0.14em] text-gray-5">Status</dt><dd className="mt-2 font-bold text-charcoal">Pending confirmation</dd></div>
            <div className="bg-gray-1 p-5"><dt className="text-xs uppercase tracking-[0.14em] text-gray-5">Payment</dt><dd className="mt-2 font-bold text-charcoal">Confirmed at fulfilment</dd></div>
          </dl>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/shop" className="bg-coral px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-coral-dark">Continue shopping</Link>
            <Link href="/order-tracking" className="border border-charcoal px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-charcoal hover:bg-charcoal hover:text-white">Track this order</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
