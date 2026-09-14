import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/Admin/AdminLoginForm";
import { isAdminEmail } from "@/lib/admin";
import { authOptions } from "@/lib/auth";

export const metadata = { title: "Admin sign in | 2TSKits", robots: { index: false, follow: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  const session = await getServerSession(authOptions);
  if (isAdminEmail(session?.user?.email)) redirect("/admin/dashboard");
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-1 px-4 py-12">
      <section className="w-full max-w-md bg-white p-7 shadow-2 sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-coral">2TSKits administration</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-charcoal">Order dashboard</h1>
        <p className="mt-3 text-sm leading-6 text-gray-6">Sign in with an approved admin email. We’ll send you a one-time secure link.</p>
        {params.error && <p className="mt-5 bg-red-50 px-4 py-3 text-sm text-red-600">This email is not authorized or the sign-in link could not be sent.</p>}
        <AdminLoginForm sent={params.sent === "1"} />
      </section>
    </main>
  );
}
