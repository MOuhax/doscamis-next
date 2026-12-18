import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-24 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="my-6">This page may have moved or the product may no longer be available.</p>
      <Link href="/en/shop" className="font-bold underline">
        Browse the shop
      </Link>
    </main>
  );
}
