"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ProductActions({ id, title, isActive }: { id: string; title: string; isActive: boolean }) {
  const router = useRouter();
  const [active, setActive] = useState(isActive);
  const [busy, setBusy] = useState<"status" | "duplicate" | "delete" | null>(null);
  const [error, setError] = useState("");

  async function request(url: string, method: string, body?: object) {
    const response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "The action failed.");
    return result;
  }

  async function toggle() {
    const next = !active;
    setBusy("status"); setError(""); setActive(next);
    try {
      await request(`/api/admin/products/${id}`, "PATCH", { isActive: next });
      router.refresh();
    } catch (actionError) {
      setActive(!next);
      setError(actionError instanceof Error ? actionError.message : "The action failed.");
    } finally { setBusy(null); }
  }

  async function duplicate() {
    setBusy("duplicate"); setError("");
    try {
      const result = await request(`/api/admin/products/${id}/duplicate`, "POST");
      router.push(`/admin/products/${result.product.id}/edit`);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "The action failed.");
      setBusy(null);
    }
  }

  async function remove() {
    if (!window.confirm(`Permanently delete “${title}”? This cannot be undone.`)) return;
    setBusy("delete"); setError("");
    try {
      await request(`/api/admin/products/${id}`, "DELETE");
      router.refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "The action failed.");
      setBusy(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={toggle} disabled={busy !== null} className={`h-9 px-3 text-xs font-bold disabled:opacity-50 ${active ? "bg-emerald-50 text-emerald-700" : "bg-gray-2 text-gray-6"}`}>
          {busy === "status" ? "Saving…" : active ? "Active" : "Inactive"}
        </button>
        <Link href={`/admin/products/${id}/edit`} className="flex h-9 items-center border border-gray-3 px-3 text-xs font-bold hover:border-charcoal">Edit</Link>
        <button onClick={duplicate} disabled={busy !== null} className="h-9 border border-gray-3 px-3 text-xs font-bold hover:border-charcoal disabled:opacity-50">{busy === "duplicate" ? "Copying…" : "Duplicate"}</button>
        <button onClick={remove} disabled={busy !== null} className="h-9 px-3 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50">{busy === "delete" ? "Deleting…" : "Delete"}</button>
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
