import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import AdminHeader from "@/components/Admin/AdminHeader";
import ProductForm from "@/components/Admin/ProductForm";
import { isAdminEmail } from "@/lib/admin";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prismaDB";

export const dynamic = "force-dynamic";
export const metadata = { title: "Add product | 2TSKits Admin", robots: { index: false, follow: false } };

export default async function NewProductPage() {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) redirect("/admin/login");
  const categories = await prisma.category.findMany({ orderBy: { title: "asc" }, select: { id: true, title: true } });
  return <main className="min-h-screen bg-gray-1 text-charcoal"><AdminHeader email={session?.user?.email} /><div className="mx-auto max-w-5xl px-4 py-8 sm:px-8"><Link href="/admin/products" className="text-sm font-bold text-gray-6 hover:text-coral">← Products</Link><h1 className="mb-6 mt-3 font-display text-3xl font-bold">Add product</h1><ProductForm categories={categories} /></div></main>;
}
