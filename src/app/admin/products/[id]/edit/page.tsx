import { getServerSession } from "next-auth";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AdminHeader from "@/components/Admin/AdminHeader";
import ProductForm from "@/components/Admin/ProductForm";
import { isAdminEmail } from "@/lib/admin";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prismaDB";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit product | 2TSKits Admin", robots: { index: false, follow: false } };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) redirect("/admin/login");
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { productImages: { orderBy: { order: "asc" } }, productVariants: { orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] } } }),
    prisma.category.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } }),
  ]);
  if (!product) notFound();
  const initial = {
    id: product.id, title: product.title, slug: product.slug, isActive: product.isActive,
    shortDescription: product.shortDescription, description: product.description ?? "", body: product.body ?? "",
    price: product.price.toString(), discountedPrice: product.discountedPrice?.toString() ?? "",
    quantity: product.quantity, sku: product.sku ?? "", categoryId: product.categoryId,
    tags: product.tags, offers: product.offers,
    images: product.productImages.map(({ url, alt }) => ({ url, alt: alt ?? "" })),
    variants: product.productVariants.map(({ color, size, image, isDefault }) => ({ color, size, image: image ?? "", isDefault })),
  };
  return <main className="min-h-screen bg-gray-1 text-charcoal"><AdminHeader email={session?.user?.email} /><div className="mx-auto max-w-5xl px-4 py-8 sm:px-8"><div className="flex flex-wrap items-end justify-between gap-3"><div><Link href="/admin/products" className="text-sm font-bold text-gray-6 hover:text-coral">← Products</Link><h1 className="mt-3 font-display text-3xl font-bold">Edit product</h1></div>{product.isActive && <Link href={`/products/${product.slug}`} target="_blank" className="text-sm font-bold underline">View in store ↗</Link>}</div><div className="mt-6"><ProductForm initial={initial} categories={categories} /></div></div></main>;
}
