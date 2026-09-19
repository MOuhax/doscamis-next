"use client";

import type { OrderStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const statuses: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

// PROCESSING = paid. Colors let paid orders stand out at a glance.
const statusStyles: Record<OrderStatus, string> = {
  PENDING: "border-yellow-500 bg-yellow-50 text-yellow-500",
  CONFIRMED: "border-blue bg-blue-light-5 text-blue-dark",
  PROCESSING: "border-success-500 bg-success-50 text-success-500",
  SHIPPED: "border-electric bg-[#eef0ff] text-electric",
  DELIVERED: "border-charcoal bg-charcoal text-white",
  CANCELLED: "border-red-500 bg-red-50 text-red-600",
};

export default function OrderStatusSelect({ id, status }: { id: string; status: OrderStatus }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function update(nextStatus: OrderStatus) {
    const previous = value;
    setValue(nextStatus);
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Status update failed.");
      router.refresh();
    } catch (updateError) {
      setValue(previous);
      setError(updateError instanceof Error ? updateError.message : "Status update failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <select
      aria-label="Order status"
      value={value}
      disabled={saving}
      onChange={(event) => update(event.target.value as OrderStatus)}
      className={`h-10 min-w-36 border px-3 text-xs font-bold tracking-wide disabled:opacity-60 ${statusStyles[value]}`}
      >
        {statuses.map((entry) => <option key={entry}>{entry}</option>)}
      </select>
      {error && <p role="alert" className="mt-1 max-w-48 text-xs text-red-600">{error}</p>}
    </div>
  );
}
