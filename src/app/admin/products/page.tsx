import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import AdminHeader from "@/components/Admin/AdminHeader";
import ProductActions from "@/components/Admin/ProductActions";
import { isAdminEmail } from "@/lib/admin";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prismaDB";
import { formatPrice } from "@/utils/formatePrice";

export const dynamic = "force-dynamic";
export const metadata = { title: "Products | 2TSKits Admin", robots: { index: false, follow: false } };

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; visibility?: string }> }) {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) redirect("/admin/login");
  const params = await searchParams;
  const query = params.q?.trim().slice(0, 100) ?? "";
  const visibility = ["active", "inactive"].includes(params.visibility ?? "") ? params.visibility : "";
  const where = {
    ...(visibility ? { isActive: visibility === "active" } : {}),
    ...(query ? { OR: [
      { title: { contains: query, mode: "insensitive" as const } },
      { slug: { contains: query, mode: "insensitive" as const } },
      { sku: { contains: query, mode: "insensitive" as const } },
    ] } : {}),
  };
  const [products, total, activeCount, outOfStock] = await Promise.all([
    prisma.product.findMany({
      where, orderBy: { updatedAt: "desc" }, take: 200,
      include: { category: { select: { title: true } }, productImages: { orderBy: { order: "asc" }, take: 1 }, productVariants: { orderBy: { isDefault: "desc" }, take: 1 } },
    }),
    prisma.product.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.count({ where: { quantity: 0 } }),
  ]);

  return (
    <main className="min-h-screen bg-gray-1 text-charcoal">
      <AdminHeader email={session?.user?.email} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><h1 className="font-display text-3xl font-bold">Products</h1><p className="mt-1 text-sm text-gray-5">Manage your catalog, inventory, and storefront visibility.</p></div>
          <Link href="/admin/products/new" className="flex h-11 items-center justify-center bg-coral px-5 text-xs font-bold uppercase tracking-wider text-white">Add product</Link>
        </div>

        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="bg-white p-5 shadow-1"><p className="text-xs uppercase tracking-wider text-gray-5">All products</p><p className="mt-2 text-3xl font-bold">{total}</p></div>
          <div className="bg-white p-5 shadow-1"><p className="text-xs uppercase tracking-wider text-gray-5">Active</p><p className="mt-2 text-3xl font-bold text-emerald-600">{activeCount}</p></div>
          <div className="bg-white p-5 shadow-1"><p className="text-xs uppercase tracking-wider text-gray-5">Out of stock</p><p className="mt-2 text-3xl font-bold text-coral">{outOfStock}</p></div>
        </section>

        <form className="mt-6 flex flex-col gap-3 bg-white p-4 shadow-1 sm:flex-row">
          <input name="q" defaultValue={query} placeholder="Search title, slug, or SKU" className="h-11 flex-1 border border-gray-3 px-4 text-sm outline-none focus:border-coral" />
          <select name="visibility" defaultValue={visibility} className="h-11 border border-gray-3 bg-white px-4 text-sm"><option value="">All visibility</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
          <button className="h-11 bg-charcoal px-6 text-xs font-bold uppercase tracking-wider text-white">Filter</button>
          {(query || visibility) && <Link href="/admin/products" className="flex h-11 items-center justify-center px-4 text-sm font-semibold underline">Clear</Link>}
        </form>

        <section className="mt-6 overflow-hidden bg-white shadow-1">
          {products.length === 0 ? <div className="px-6 py-16 text-center text-gray-6">No products match this view.</div> : (
            <div className="divide-y divide-gray-3">
              {products.map((product) => {
                const image = product.productImages[0]?.url ?? product.productVariants[0]?.image;
                return <article key={product.id} className="grid gap-4 p-4 sm:grid-cols-[72px_1fr] sm:p-5 lg:grid-cols-[72px_1fr_auto] lg:items-center">
                  <div className="h-[72px] w-[72px] bg-gray-1 bg-cover bg-center" style={image ? { backgroundImage: `url(${JSON.stringify(image)})` } : undefined} aria-label={image ? `${product.title} image` : "No image"} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2"><h2 className="truncate font-display text-lg font-bold">{product.title}</h2>{product.quantity === 0 && <span className="bg-red-50 px-2 py-1 text-[10px] font-bold uppercase text-red-600">Out of stock</span>}</div>
                    <p className="mt-1 text-xs text-gray-5">{product.category?.title ?? "Uncategorized"} · {product.sku || "No SKU"} · {product.quantity} in stock</p>
                    <p className="mt-2 font-bold text-coral">{formatPrice(Number(product.discountedPrice ?? product.price))}{product.discountedPrice && <span className="ml-2 text-xs font-normal text-gray-5 line-through">{formatPrice(Number(product.price))}</span>}</p>
                  </div>
                  <ProductActions id={product.id} title={product.title} isActive={product.isActive} />
                </article>;
              })}
            </div>
          )}
          {products.length === 200 && <p className="border-t border-gray-3 p-4 text-center text-xs text-gray-5">Showing the 200 most recently updated products. Use search to find older items.</p>}
        </section>
      </div>
    </main>
  );
}
