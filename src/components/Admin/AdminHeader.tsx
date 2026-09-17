import Link from "next/link";
import AdminSignOut from "@/components/Admin/AdminSignOut";

export default function AdminHeader({ email }: { email?: string | null }) {
  return (
    <header className="border-b border-gray-3 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-coral">2TSKits Admin</p>
          <nav className="mt-2 flex items-center gap-5 text-sm font-bold">
            <Link href="/admin/dashboard" className="hover:text-coral">Orders</Link>
            <Link href="/admin/products" className="hover:text-coral">Products</Link>
            <Link href="/admin/categories" className="hover:text-coral">Categories</Link>
          </nav>
        </div>
        <div className="text-left sm:text-right">
          <p className="mb-1 text-xs text-gray-5">{email}</p>
          <AdminSignOut />
        </div>
      </div>
    </header>
  );
}
