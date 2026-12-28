"use client";

import { useRef, useState } from "react";
import { useTranslations } from "use-intl";
import Image from "next/image";
import { Link, useCatalogue, useCopy, usePrice } from "@/i18n/client";
import { useListingAnalytics } from "@/components/Common/useListingAnalytics";
import type { ShopProduct } from "@/lib/productCard";
import type { BundlePreview, ShirtChoice } from "@/lib/shirtBundle";
import { fixCase } from "@/lib/productSeo";
import { trackGAEvent } from "@/lib/ga";
import ShirtDialog from "./ShirtDialog";

function PickCard({ item, index, onChoose, offer }: {
  offer?: string;
  item: ShopProduct; index: number; onChoose: () => void;
}) {
  const copy = useCopy();
  const format = usePrice();
  const catalogue = useCatalogue();
  const { ref, onSelect } = useListingAnalytics(item, { id: "product-bundle", index });
  const title = catalogue(fixCase(item.title));
  return (
    <article ref={ref} className="flex w-[43%] max-w-44 shrink-0 snap-start flex-col sm:w-[30%]">
      <button
        type="button"
        aria-label={`${copy.bundleChooseSize} · ${title}`}
        onClick={() => { onSelect?.(); onChoose(); }}
        className="flex h-full w-full flex-col text-left"
      >
        <span className="relative aspect-square w-full overflow-hidden rounded-xl border border-gray-3">
          <Image src={item.image} fill sizes="(max-width: 480px) 42vw, 176px" alt="" className="object-contain p-2" />
        </span>
        <span className="my-1.5 line-clamp-2 text-xs font-bold leading-4 text-ink">{title}</span>
        <span className="mt-auto text-sm font-bold text-ink">{format(item.discountedPrice ?? item.price)}</span>
        {offer && <span className="text-xs font-bold text-[#087451]">{offer}</span>}
        <span className="mt-1.5 flex min-h-11 w-full items-center justify-center rounded-lg border border-gray-3 bg-gray-1 text-xs font-semibold text-ink">
          + {copy.bundleChooseSize}
        </span>
      </button>
    </article>
  );
}

export default function BundlePicker({ shelf, preview, nextCosts, onAdd, costOf, patchesEnabled }: {
  shelf: ShopProduct[]; preview: BundlePreview; nextCosts: Map<string, number>; patchesEnabled: boolean;
  onAdd: (item: ShopProduct, choice: ShirtChoice) => void; costOf: (item: ShopProduct, choice: ShirtChoice) => number;
}) {
  const [editing, setEditing] = useState<ShopProduct | null>(null);
  const copy = useCopy();
  const t = useTranslations();
  const { target, active, missing } = preview;
  const format = usePrice();
  const row = useRef<HTMLDivElement>(null);

  function nextOffer(id: string) {
    const cost = nextCosts.get(id);
    if (cost === undefined || !target) return;
    return cost === 0 ? t("bundleFreeNext", target) : t("bundlePriceNext", { ...target, amount: format(cost) });
  }

  function scrollByCard(direction: number) {
    const el = row.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  }

  function add(choice: ShirtChoice) {
    if (!editing) return;
    onAdd(editing, choice);
    setEditing(null);
    // The added shirt leaves the shelf. Start again from the best next one.
    row.current?.scrollTo({ left: 0 });
  }

  return (
    <section id="pair-shirts" className="mt-5 border-t border-gray-3 pt-4">
      {active && <p aria-live="polite" className="mb-1 text-xs font-bold text-[#087451]">✓ {t("bundleReached", active)}</p>}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold leading-tight tracking-tight">{target ? t("bundleTitle", { count: missing }) : copy.bundleOthers}</h2>
        <div className="hidden gap-1 sm:flex">
          <button type="button" onClick={() => scrollByCard(-1)} aria-label={copy.bundlePrevious} className="size-11 rounded-full border border-gray-3">←</button>
          <button type="button" onClick={() => scrollByCard(1)} aria-label={copy.bundleNext} className="size-11 rounded-full border border-gray-3">→</button>
        </div>
        <Link href="/shop" className="shrink-0 py-1 text-xs font-semibold text-slate hover:underline sm:hidden">{copy.bundleMore} →</Link>
      </div>
      <p className="mb-3 mt-1 text-xs leading-4 text-slate">{copy.bundleHelp}</p>
      <div ref={row} className="flex snap-x gap-3 overflow-x-auto overscroll-x-contain pb-2">
        {shelf.map((item, index) => (
          <PickCard key={item.id} item={item} index={index} offer={nextOffer(item.id)} onChoose={() => setEditing(item)} />
        ))}
        {/* A new tab keeps the size and printing already chosen here. */}
        <Link href="/shop" target="_blank" rel="noopener" onClick={() => trackGAEvent("bundle_shop_open", { shirt_count: preview.shirtCount })}
          className="flex aspect-square w-[43%] self-start max-w-44 shrink-0 snap-start flex-col items-center justify-center gap-2 rounded-xl border border-gray-3 bg-gray-1 p-3 text-center text-sm text-ink sm:w-[30%]">
          <span>{copy.bundleNotFound}</span>
          <strong className="underline underline-offset-4">{copy.bundleShop}</strong>
        </Link>
      </div>
      {editing && <ShirtDialog item={editing} offer={nextOffer(editing.id)} costOf={choice => costOf(editing, choice)}
        patchesEnabled={patchesEnabled} onAdd={add} onClose={() => setEditing(null)} />}
    </section>
  );
}
