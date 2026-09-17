"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { generateSlug } from "@/utils/slugGenerate";

type Category = { id: number; title: string };
type ImageRow = { url: string; alt: string };
type VariantRow = { color: string; size: string; image: string; isDefault: boolean };
export type AdminProductFormData = {
  id?: string; title: string; slug: string; isActive: boolean; shortDescription: string;
  description: string; body: string; price: string; discountedPrice: string; quantity: number;
  sku: string; categoryId: number | null; tags: string[]; offers: string[];
  images: ImageRow[]; variants: VariantRow[];
};

const inputClass = "mt-1 h-11 w-full border border-gray-3 bg-white px-3 text-sm outline-none focus:border-coral";
const labelClass = "text-xs font-bold uppercase tracking-wider text-gray-6";

export default function ProductForm({ initial, categories }: { initial?: AdminProductFormData; categories: Category[] }) {
  const router = useRouter();
  const [form, setForm] = useState<AdminProductFormData>(initial ?? {
    title: "", slug: "", isActive: true, shortDescription: "", description: "", body: "",
    price: "", discountedPrice: "", quantity: 0, sku: "", categoryId: null, tags: [], offers: [], images: [], variants: [],
  });
  const [tags, setTags] = useState(form.tags.join(", "));
  const [offers, setOffers] = useState(form.offers.join("\n"));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isEditing = Boolean(form.id);

  function field<K extends keyof AdminProductFormData>(key: K, value: AdminProductFormData[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  function updateImage(index: number, key: keyof ImageRow, value: string) {
    field("images", form.images.map((row, rowIndex) => rowIndex === index ? { ...row, [key]: value } : row));
  }
  function updateVariant(index: number, key: keyof VariantRow, value: string | boolean) {
    field("variants", form.variants.map((row, rowIndex) => rowIndex === index
      ? { ...row, [key]: value }
      : key === "isDefault" && value ? { ...row, isDefault: false } : row));
  }

  async function submit(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const response = await fetch(isEditing ? `/api/admin/products/${form.id}` : "/api/admin/products", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          slug: form.slug || generateSlug(form.title),
          tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
          offers: offers.split("\n").map((offer) => offer.trim()).filter(Boolean),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The product could not be saved.");
      router.push("/admin/products");
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "The product could not be saved.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {error && <div role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      <section className="grid gap-5 bg-white p-5 shadow-1 sm:p-7 lg:grid-cols-2">
        <div className="lg:col-span-2"><h2 className="font-display text-xl font-bold">Product details</h2></div>
        <label className={labelClass}>Title<input required value={form.title} onChange={(event) => field("title", event.target.value)} onBlur={() => !form.slug && field("slug", generateSlug(form.title))} className={inputClass} /></label>
        <label className={labelClass}>Slug<input required value={form.slug} onChange={(event) => field("slug", generateSlug(event.target.value))} placeholder="generated-from-title" className={inputClass} /></label>
        <label className={labelClass}>Regular price<input required min="0" step="0.01" type="number" value={form.price} onChange={(event) => field("price", event.target.value)} className={inputClass} /></label>
        <label className={labelClass}>Sale price <span className="font-normal normal-case">(optional)</span><input min="0" step="0.01" type="number" value={form.discountedPrice} onChange={(event) => field("discountedPrice", event.target.value)} className={inputClass} /></label>
        <label className={labelClass}>Stock<input required min="0" step="1" type="number" value={form.quantity} onChange={(event) => field("quantity", Number(event.target.value))} className={inputClass} /></label>
        <label className={labelClass}>SKU<input value={form.sku} onChange={(event) => field("sku", event.target.value)} className={inputClass} /></label>
        <label className="flex items-center gap-3 self-end pb-2 text-sm font-bold"><input type="checkbox" checked={form.isActive} onChange={(event) => field("isActive", event.target.checked)} className="h-5 w-5 accent-[#ff624b]" />Active and visible in the store</label>
        <label className={`${labelClass} lg:col-span-2`}>Short description<textarea required rows={3} value={form.shortDescription} onChange={(event) => field("shortDescription", event.target.value)} className="mt-1 w-full border border-gray-3 p-3 text-sm outline-none focus:border-coral" /></label>
        <label className={`${labelClass} lg:col-span-2`}>Description<textarea rows={6} value={form.description} onChange={(event) => field("description", event.target.value)} className="mt-1 w-full border border-gray-3 p-3 text-sm outline-none focus:border-coral" /></label>
        <label className={`${labelClass} lg:col-span-2`}>Additional product content<textarea rows={6} value={form.body} onChange={(event) => field("body", event.target.value)} className="mt-1 w-full border border-gray-3 p-3 text-sm outline-none focus:border-coral" /></label>
        <label className={labelClass}>Offers <span className="font-normal normal-case">(one per line)</span><textarea rows={3} value={offers} onChange={(event) => setOffers(event.target.value)} className="mt-1 w-full border border-gray-3 p-3 text-sm outline-none focus:border-coral" /></label>
      </section>

      <section className="bg-white p-5 shadow-1 sm:p-7">
        <h2 className="font-display text-xl font-bold">Category & Tags</h2>
        <p className="mt-1 text-sm text-gray-5">Assign this product to a category and add tags for filtering.</p>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div>
            <label className={labelClass}>Category</label>
            <select
              value={form.categoryId ?? ""}
              onChange={(event) => field("categoryId", event.target.value ? Number(event.target.value) : null)}
              className={inputClass}
            >
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.title}</option>
              ))}
            </select>
            {form.categoryId && (
              <p className="mt-2 text-xs text-green-600">
                ✓ Assigned to: {categories.find(c => c.id === form.categoryId)?.title}
              </p>
            )}
          </div>
          <div>
            <label className={labelClass}>Tags <span className="font-normal normal-case">(comma separated)</span></label>
            <input
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="e.g. serie-a, home-kit, 2024-25"
              className={inputClass}
            />
            {tags && (
              <div className="mt-2 flex flex-wrap gap-1">
                {tags.split(",").map((tag) => tag.trim()).filter(Boolean).map((tag, i) => (
                  <span key={i} className="rounded bg-gray-200 px-2 py-0.5 text-xs font-medium">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white p-5 shadow-1 sm:p-7">
        <div className="flex items-center justify-between"><div><h2 className="font-display text-xl font-bold">Images</h2><p className="mt-1 text-sm text-gray-5">The first image is the primary product image.</p></div><button type="button" onClick={() => field("images", [...form.images, { url: "", alt: "" }])} className="h-10 bg-gray-1 px-4 text-xs font-bold">Add image</button></div>
        <div className="mt-5 space-y-3">{form.images.length === 0 && <p className="text-sm text-gray-5">No gallery images yet.</p>}{form.images.map((image, index) => <div key={index} className="grid gap-3 border border-gray-3 p-3 sm:grid-cols-[1fr_1fr_auto]"><input aria-label={`Image ${index + 1} URL`} placeholder="Image URL" value={image.url} onChange={(event) => updateImage(index, "url", event.target.value)} className="h-10 border border-gray-3 px-3 text-sm" /><input aria-label={`Image ${index + 1} alt text`} placeholder="Alt text" value={image.alt} onChange={(event) => updateImage(index, "alt", event.target.value)} className="h-10 border border-gray-3 px-3 text-sm" /><button type="button" onClick={() => field("images", form.images.filter((_, rowIndex) => rowIndex !== index))} className="px-3 text-xs font-bold text-red-600">Remove</button></div>)}</div>
      </section>

      <section className="bg-white p-5 shadow-1 sm:p-7">
        <div className="flex items-center justify-between"><div><h2 className="font-display text-xl font-bold">Variants</h2><p className="mt-1 text-sm text-gray-5">Add available color and size combinations.</p></div><button type="button" onClick={() => field("variants", [...form.variants, { color: "", size: "", image: "", isDefault: form.variants.length === 0 }])} className="h-10 bg-gray-1 px-4 text-xs font-bold">Add variant</button></div>
        <div className="mt-5 space-y-3">{form.variants.length === 0 && <p className="text-sm text-gray-5">No variants yet.</p>}{form.variants.map((variant, index) => <div key={index} className="grid gap-3 border border-gray-3 p-3 md:grid-cols-[1fr_1fr_1.5fr_auto_auto]"><input aria-label={`Variant ${index + 1} color`} placeholder="Color" value={variant.color} onChange={(event) => updateVariant(index, "color", event.target.value)} className="h-10 border border-gray-3 px-3 text-sm" /><input aria-label={`Variant ${index + 1} size`} placeholder="Size" value={variant.size} onChange={(event) => updateVariant(index, "size", event.target.value)} className="h-10 border border-gray-3 px-3 text-sm" /><input aria-label={`Variant ${index + 1} image`} placeholder="Image URL (optional)" value={variant.image} onChange={(event) => updateVariant(index, "image", event.target.value)} className="h-10 border border-gray-3 px-3 text-sm" /><label className="flex items-center gap-2 text-xs font-bold"><input type="radio" name="defaultVariant" checked={variant.isDefault} onChange={() => updateVariant(index, "isDefault", true)} />Default</label><button type="button" onClick={() => field("variants", form.variants.filter((_, rowIndex) => rowIndex !== index))} className="px-3 text-xs font-bold text-red-600">Remove</button></div>)}</div>
      </section>

      <div className="flex justify-end gap-3"><button type="button" onClick={() => router.push("/admin/products")} className="h-12 border border-gray-3 px-6 text-sm font-bold">Cancel</button><button disabled={saving} className="h-12 bg-coral px-7 text-sm font-bold text-white disabled:opacity-60">{saving ? "Saving…" : isEditing ? "Save changes" : "Create product"}</button></div>
    </form>
  );
}
