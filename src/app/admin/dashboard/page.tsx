import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { OrderStatus } from "@prisma/client";
import AdminHeader from "@/components/Admin/AdminHeader";
import OrderStatusSelect from "@/components/Admin/OrderStatusSelect";
import { isAdminEmail } from "@/lib/admin";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prismaDB";
import { formatPrice } from "@/utils/formatePrice";

export const dynamic = "force-dynamic";
export const metadata = { title: "Orders | 2TSKits Admin", robots: { index: false, follow: false } };

const statusOptions: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; source?: string }> }) {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) redirect("/admin/login");
  const params = await searchParams;
  const status = statusOptions.includes(params.status as OrderStatus) ? params.status as OrderStatus : undefined;
  const query = params.q?.trim().slice(0, 100) ?? "";
  const source = params.source?.trim().toLowerCase().slice(0, 60) || undefined;
  const where = {
    ...(status ? { status } : {}),
    ...(source ? { source } : {}),
    ...(query ? { OR: [
      { orderNumber: { contains: query, mode: "insensitive" as const } },
      { email: { contains: query, mode: "insensitive" as const } },
      { firstName: { contains: query, mode: "insensitive" as const } },
      { lastName: { contains: query, mode: "insensitive" as const } },
    ] } : {}),
  };

  const [orders, orderCount, pendingCount, revenue, sourceStats, allSources] = await Promise.all([
    prisma.order.findMany({ where, include: { items: true }, orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.order.count({ where: { ...(source ? { source } : {}) } }),
    prisma.order.count({ where: { status: "PENDING", ...(source ? { source } : {}) } }),
    prisma.order.aggregate({ where: { status: { not: "CANCELLED" }, ...(source ? { source } : {}) }, _sum: { total: true } }),
    prisma.order.groupBy({ by: ["source"], _count: { _all: true }, _sum: { total: true }, orderBy: { _count: { source: "desc" } } }),
    prisma.order.findMany({ distinct: ["source"], select: { source: true } }),
  ]);

  return (
    <main className="min-h-screen bg-gray-1 text-charcoal">
      <AdminHeader email={session?.user?.email} />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        <h1 className="mb-6 font-display text-3xl font-bold">Orders</h1>
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="bg-white p-5 shadow-1"><p className="text-xs uppercase tracking-wider text-gray-5">All orders</p><p className="mt-2 text-3xl font-bold">{orderCount}</p></div>
          <div className="bg-white p-5 shadow-1"><p className="text-xs uppercase tracking-wider text-gray-5">Awaiting action</p><p className="mt-2 text-3xl font-bold text-coral">{pendingCount}</p></div>
          <div className="bg-white p-5 shadow-1"><p className="text-xs uppercase tracking-wider text-gray-5">Gross revenue</p><p className="mt-2 text-3xl font-bold">{formatPrice(Number(revenue._sum.total ?? 0))}</p></div>
        </section>

        <section className="mt-6 bg-white p-5 shadow-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-5">Sales by origin</h2>
          {sourceStats.length === 0 ? (
            <p className="mt-3 text-sm text-gray-5">No attribution data yet — new orders will be tagged automatically.</p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {sourceStats.map((entry) => (
                <Link
                  key={entry.source ?? "unknown"}
                  href={source === (entry.source ?? "direct") ? "/admin/dashboard" : `/admin/dashboard?source=${encodeURIComponent(entry.source ?? "direct")}`}
                  className={`border p-4 transition hover:border-coral ${source === (entry.source ?? "direct") ? "border-coral bg-coral/5" : "border-gray-3"}`}
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-coral">{entry.source ?? "direct"}</p>
                  <p className="mt-1 text-2xl font-bold">{entry._count._all} <span className="text-sm font-normal text-gray-5">orders</span></p>
                  <p className="mt-1 text-sm font-semibold text-gray-6">{formatPrice(Number(entry._sum.total ?? 0))}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <form className="mt-6 flex flex-col gap-3 bg-white p-4 shadow-1 sm:flex-row">
          <input name="q" defaultValue={query} placeholder="Search order, customer, or email" className="h-11 flex-1 border border-gray-3 px-4 text-sm outline-none focus:border-coral" />
          <select name="status" defaultValue={status ?? ""} className="h-11 border border-gray-3 bg-white px-4 text-sm"><option value="">All statuses</option>{statusOptions.map((entry) => <option key={entry}>{entry}</option>)}</select>
          <select name="source" defaultValue={source ?? ""} className="h-11 border border-gray-3 bg-white px-4 text-sm">
            <option value="">All origins</option>
            {allSources.map((entry) => entry.source).filter(Boolean).sort().map((entry) => <option key={entry!} value={entry!}>{entry}</option>)}
          </select>
          <button className="h-11 bg-charcoal px-6 text-xs font-bold uppercase tracking-wider text-white">Filter</button>
          {(query || status || source) && <Link href="/admin/dashboard" className="flex h-11 items-center justify-center px-4 text-sm font-semibold underline">Clear</Link>}
        </form>

        <section className="mt-6 space-y-4">
          {orders.length === 0 && <div className="bg-white px-6 py-16 text-center text-gray-6">No orders match this view.</div>}
          {orders.map((order) => (
            <article key={order.id} className="bg-white p-5 shadow-1 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3"><h2 className="font-display text-xl font-bold">{order.orderNumber}</h2><span className="bg-gray-1 px-2.5 py-1 text-xs font-bold">{order.paymentMethod}</span><Link href={`/admin/dashboard?source=${encodeURIComponent(order.source ?? "direct")}`} title={`Filter by ${order.source ?? "direct"}`} className="bg-charcoal px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white">📍 {order.source ?? "direct"}</Link></div>
                  <p className="mt-1 text-sm text-gray-5">{order.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}{order.utmCampaign ? ` · ${order.utmCampaign}` : ""}{order.utmSource && order.utmSource !== order.source ? ` · utm: ${order.utmSource}` : ""}</p>
                </div>
                <div className="flex items-center gap-4"><p className="font-display text-xl font-bold text-coral">{formatPrice(Number(order.total))}</p><OrderStatusSelect id={order.id} status={order.status} /></div>
              </div>

              <div className="mt-5 grid gap-5 border-t border-gray-3 pt-5 md:grid-cols-3">
                <div><p className="text-xs font-bold uppercase tracking-wider text-gray-5">Customer</p><p className="mt-2 font-semibold">{`${order.firstName} ${order.lastName}`.trim() || "Awaiting Shopify checkout"}</p><a href={`mailto:${order.email}`} className="mt-1 block text-sm text-gray-6 underline">{order.email}</a>{order.phone && <a href={`tel:${order.phone}`} className="mt-1 block text-sm text-gray-6">{order.phone}</a>}</div>
                <div><p className="text-xs font-bold uppercase tracking-wider text-gray-5">Delivery</p>{order.address ? <p className="mt-2 text-sm leading-6">{order.address}{order.apartment ? `, ${order.apartment}` : ""}<br />{order.postcode} {order.city}<br />{order.country}</p> : <p className="mt-2 text-sm text-gray-5">Collected by Shopify after payment.</p>}</div>
                <div><p className="text-xs font-bold uppercase tracking-wider text-gray-5">Totals</p><dl className="mt-2 space-y-1 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(Number(order.subtotal))}</dd></div><div className="flex justify-between"><dt>Discount</dt><dd>−{formatPrice(Number(order.discount))}</dd></div><div className="flex justify-between"><dt>Shipping</dt><dd>{formatPrice(Number(order.shipping))}</dd></div></dl></div>
              </div>

              <details className="mt-5 border-t border-gray-3 pt-4">
                <summary className="cursor-pointer text-sm font-bold">View {order.items.length} item{order.items.length === 1 ? "" : "s"}</summary>
                <div className="mt-4 divide-y divide-gray-3">
                  {order.items.map((item) => <div key={item.id} className="flex justify-between gap-5 py-3 text-sm"><div><p className="font-semibold">{item.quantity} × {item.name}</p>{(item.size || item.color || item.customName || item.customNumber) && <p className="mt-1 text-xs text-gray-5">{[item.size && `Size: ${item.size}`, item.color && `Color: ${item.color}`, item.customName && `Name: ${item.customName}`, item.customNumber && `Number: ${item.customNumber}`].filter(Boolean).join(" · ")}</p>}</div><p className="shrink-0 font-semibold">{formatPrice(Number(item.lineTotal))}</p></div>)}
                </div>
                {order.notes && <div className="mt-4 bg-gray-1 p-4 text-sm"><strong>Order note:</strong> {order.notes}</div>}
                {(order.utmSource || order.utmMedium || order.utmCampaign || order.referrer || order.landingPage) && (
                  <div className="mt-4 bg-gray-1 p-4 text-xs leading-5 text-gray-6">
                    <strong>Origin:</strong> {order.source ?? "direct"}
                    {order.utmSource && <> · utm_source={order.utmSource}</>}
                    {order.utmMedium && <> · utm_medium={order.utmMedium}</>}
                    {order.utmCampaign && <> · utm_campaign={order.utmCampaign}</>}
                    {order.utmTerm && <> · utm_term={order.utmTerm}</>}
                    {order.utmContent && <> · utm_content={order.utmContent}</>}
                    {order.referrer && <><br /><strong>Referrer:</strong> <span className="break-all">{order.referrer}</span></>}
                    {order.landingPage && <><br /><strong>Landing:</strong> <span className="break-all">{order.landingPage}</span></>}
                  </div>
                )}
              </details>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
