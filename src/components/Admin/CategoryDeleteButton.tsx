"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  id: number;
  title: string;
  productCount: number;
}

export default function CategoryDeleteButton({ id, title, productCount }: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (productCount > 0) {
      alert(`Cannot delete "${title}" - it has ${productCount} products. Remove products first.`);
      return;
    }

    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete");
      }
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete category");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading || productCount > 0}
      className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
        productCount > 0
          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
          : "bg-red-600 text-white hover:bg-red-700"
      }`}
    >
      {loading ? "Deleting..." : "Delete"}
    </button>
  );
}
