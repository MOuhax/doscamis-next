"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Link, useCatalogue, useCopy, usePrice } from "@/i18n/client";
import type { ShopProduct } from "@/lib/productCard";
import type { ShirtChoice } from "@/lib/shirtBundle";
import { getSuggestedPatches } from "@/lib/patch-suggestions";
import { PATCH_PRICE } from "@/lib/patches";
import { fixCase } from "@/lib/productSeo";
import { PatchTile } from "./PatchSelector";
import { Printing, SizeOptions } from "./ShirtOptions";

// Size, printing and patches for one suggested shirt, added straight to the cart.
export default function ShirtDialog({ item, offer, costOf, patchesEnabled, onAdd, onClose }: {
  item: ShopProduct; offer?: string; patchesEnabled: boolean;
  costOf: (choice: ShirtChoice) => number; onAdd: (choice: ShirtChoice) => void; onClose: () => void;
}) {
  const copy = useCopy();
  const catalogue = useCatalogue();
  const format = usePrice();
  const dialog = useRef<HTMLDialogElement>(null);
  const [size, setSize] = useState("");
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [patches, setPatches] = useState<string[]>([]);
  const suggestions = patchesEnabled ? getSuggestedPatches(item.title, item.categorySlug?.replaceAll("-", " ")) : [];
  const choice: ShirtChoice = { id: item.id, name, number, size, patches };
  const cost = costOf(choice);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      ref={dialog} aria-labelledby="bundle-shirt-title" onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      className="mx-auto mb-0 mt-auto max-h-[90dvh] w-full max-w-lg rounded-t-2xl bg-white text-ink shadow-xl backdrop:bg-ink/50 sm:my-auto sm:rounded-2xl"
    >
      <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex items-start gap-3">
          <Image src={item.image} alt="" width={84} height={84} className="size-20 rounded-lg border border-gray-3 object-contain p-1" />
          <div className="flex-1">
            <h3 id="bundle-shirt-title" className="font-bold leading-tight">{catalogue(fixCase(item.title))}</h3>
            <p className="mt-1 font-semibold">{format(item.discountedPrice ?? item.price)}</p>
            {offer && <p className="text-sm font-bold text-[#087451]">{offer}</p>}
            <Link href={`/products/${item.slug}`} target="_blank" rel="noopener" className="text-xs underline underline-offset-2">{copy.bundleProduct} ↗</Link>
          </div>
          <button type="button" aria-label={copy.close} className="-mr-2 -mt-2 size-11 text-2xl" onClick={onClose}>×</button>
        </div>
        <p className="mb-2 mt-4 text-sm font-bold">{copy.bundleChooseSize}</p>
        <SizeOptions sizes={item.sizes} selected={size} onSelect={setSize} />
        <Printing name={name} number={number} onName={setName} onNumber={setNumber} />
        {suggestions.length > 0 && (
          <div role="group" aria-labelledby="bundle-patches-title" className="mt-3">
            <p id="bundle-patches-title" className="mb-1.5 flex justify-between gap-2 text-[13px] font-semibold text-ink">
              <span>{copy.bundlePatch} <span className="ml-1 font-normal text-slate">{copy.optional}</span></span>
              <span className="font-normal text-slate">+{format(PATCH_PRICE)} {copy.each}</span>
            </p>
            <div className="grid grid-cols-4 gap-2">
              {suggestions.map(patch => (
                <PatchTile key={patch.slug} patch={patch} isSelected={patches.includes(patch.slug)} disabled={false}
                  onToggle={({ slug }) => setPatches(now => now.includes(slug) ? now.filter(s => s !== slug) : [...now, slug])} />
              ))}
            </div>
          </div>
        )}
        <button type="button" disabled={!size} onClick={() => onAdd(choice)}
          className="mt-5 min-h-12 w-full rounded-xl bg-[#dc2626] px-4 text-sm font-bold text-white transition hover:bg-[#be123c] disabled:bg-gray-3 disabled:text-slate">
          {size ? `${copy.addToCart} · ${cost > 0 ? `+${format(cost)}` : copy.bundleNoCost}` : copy.bundleChooseSize}
        </button>
      </div>
    </dialog>
  );
}
