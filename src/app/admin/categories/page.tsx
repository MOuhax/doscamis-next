import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import AdminHeader from "@/components/Admin/AdminHeader";
import { isAdminEmail } from "@/lib/admin";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prismaDB";
import CategoryDeleteButton from "@/components/Admin/CategoryDeleteButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Categories | 2TSKits Admin", robots: { index: false, follow: false } };

export default async function AdminCategoriesPage() {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) redirect("/admin/login");

  const categories = await prisma.category.findMany({
    include: {
      _count: {
        select: { products: true },
      },
    },
    orderBy: { title: "asc" },
  });

  return (
    <main className="min-h-screen bg-gray-1 text-charcoal">
      <AdminHeader email={session?.user?.email} />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        <h1 className="mb-6 font-display text-3xl font-bold">Categories</h1>

        <section className="bg-white shadow-1">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-3 bg-gray-1">
              <tr>
                <th className="px-4 py-3 font-bold uppercase tracking-wider text-xs">ID</th>
                <th className="px-4 py-3 font-bold uppercase tracking-wider text-xs">Title</th>
                <th className="px-4 py-3 font-bold uppercase tracking-wider text-xs">Slug</th>
                <th className="px-4 py-3 font-bold uppercase tracking-wider text-xs">Products</th>
                <th className="px-4 py-3 font-bold uppercase tracking-wider text-xs">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-3">
              {categories.map((category) => (
                <tr key={category.id} className="hover:bg-gray-1">
                  <td className="px-4 py-3">{category.id}</td>
                  <td className="px-4 py-3 font-semibold">{category.title}</td>
                  <td className="px-4 py-3 text-gray-6">{category.slug}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                      category._count.products === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-green-100 text-green-700"
                    }`}>
                      {category._count.products}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <CategoryDeleteButton
                      id={category.id}
                      title={category.title}
                      productCount={category._count.products}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {categories.length === 0 && (
            <div className="px-6 py-16 text-center text-gray-6">No categories found.</div>
          )}
        </section>
      </div>
    </main>
  );
}
