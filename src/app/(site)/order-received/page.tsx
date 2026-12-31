import type { Metadata } from "next";
import { Link } from "@/i18n/client";
import { locales } from "@/i18n/routes";
import { messages } from "@/i18n/messages";

export const metadata: Metadata = {
  title: "Pedido recibido | DosCamis",
  description: "Confirmación de tu pedido de DosCamis.",
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ locale?: string }>;
  searchParams: Promise<{ order?: string; total?: string }>;
};

export default async function Page({ params: routeParams, searchParams }: PageProps) {
  const locale = (await routeParams).locale === "en" ? "en" : "es";
  const copy = messages[locale];
  const spanish = locale === "es";
  const formatPrice = new Intl.NumberFormat(locales[locale].region, { style: "currency", currency: "EUR" }).format;
  const params = await searchParams;
  const total = Number(params.total);

  return (
    <main className="bg-gray-1 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-8">
        <section className="bg-white p-7 text-center shadow-1 sm:p-12">
          <div className="mx-auto flex size-18 items-center justify-center rounded-full bg-success-50 text-4xl text-success-500">✓</div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-success-500">{spanish ? "Pedido recibido" : "Order received"}</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-charcoal sm:text-4xl">{spanish ? "Gracias por tu pedido" : "Thank you for your order"}</h1>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-6">{spanish ? "Hemos recibido tu pedido. Guarda el número de referencia y revisa tu correo para estar al tanto de las novedades." : "We have received your order. Keep the reference below for your records and watch your inbox for the next update."}</p>

          <dl className="mx-auto mt-8 grid max-w-xl gap-px bg-gray-3 text-left sm:grid-cols-2">
            <div className="bg-gray-1 p-5"><dt className="text-xs uppercase tracking-[0.14em] text-gray-5">{spanish ? "Número de pedido" : "Order number"}</dt><dd className="mt-2 font-bold text-charcoal">{params.order || (spanish ? "Pendiente" : "Pending")}</dd></div>
            <div className="bg-gray-1 p-5"><dt className="text-xs uppercase tracking-[0.14em] text-gray-5">Total</dt><dd className="mt-2 font-bold text-charcoal">{Number.isFinite(total) ? formatPrice(total) : "—"}</dd></div>
            <div className="bg-gray-1 p-5"><dt className="text-xs uppercase tracking-[0.14em] text-gray-5">{spanish ? "Estado" : "Status"}</dt><dd className="mt-2 font-bold text-charcoal">{spanish ? "Pendiente de confirmación" : "Pending confirmation"}</dd></div>
            <div className="bg-gray-1 p-5"><dt className="text-xs uppercase tracking-[0.14em] text-gray-5">{spanish ? "Pago" : "Payment"}</dt><dd className="mt-2 font-bold text-charcoal">{spanish ? "Se confirma al preparar el pedido" : "Confirmed at fulfilment"}</dd></div>
          </dl>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/shop" className="bg-coral px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-coral-dark">{copy.continueShopping}</Link>
            <Link href="/order-tracking" className="border border-charcoal px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-charcoal hover:bg-charcoal hover:text-white">{copy.trackYourOrder}</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
