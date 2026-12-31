"use client";

import { useRef, useState } from "react";
import { useTranslations } from "use-intl";
import Image from "next/image";
import { A11y, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide, type SwiperRef } from "swiper/react";
import { Link, useCatalogue, useCopy, usePrice } from "@/i18n/client";
import { useListingAnalytics } from "@/components/Common/useListingAnalytics";
import type { ShopProduct } from "@/lib/productCard";
import type { BundlePreview, ShirtChoice } from "@/lib/shirtBundle";
import { fixCase } from "@/lib/productSeo";
import { trackGAEvent } from "@/lib/ga";
import ShirtDialog from "./ShirtDialog";

import "swiper/css";
import "swiper/css/a11y";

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
    <article ref={ref} className="flex h-full flex-col font-product">
      <Link href={`/products/${item.slug}`} onClick={onSelect} className="group">
        <span className="relative block aspect-square overflow-hidden rounded-xl border border-gray-3">
          <Image src={item.image} fill sizes="(max-width: 639px) 42vw, (max-width: 1023px) 29vw, 246px"
            alt="" className="object-contain p-2 motion-safe:transition-transform group-hover:scale-[1.03]" />
        </span>
        <h3 className="mt-2 line-clamp-2 text-[13px] font-bold leading-snug group-hover:underline sm:text-sm">{title}</h3>
      </Link>
      <p className="mt-auto pt-1 text-sm font-semibold text-[#dc2626]">{format(item.discountedPrice ?? item.price)}</p>
      {offer && <span className="text-xs font-bold text-[#087451]">{offer}</span>}
      <button
        type="button"
        aria-label={`${copy.bundleChooseSize} · ${title}`}
        aria-haspopup="dialog"
        onClick={() => { onSelect?.(); onChoose(); }}
        className="mt-2 min-h-11 rounded-lg border border-gray-3 text-xs font-semibold transition-colors hover:border-ink hover:bg-ink hover:text-white sm:text-sm"
      >
        + {copy.bundleChooseSize}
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
  const { target } = preview;
  const format = usePrice();
  const slider = useRef<SwiperRef>(null);

  function nextOffer(id: string) {
    const cost = nextCosts.get(id);
    if (cost === undefined || !target) return;
    return cost === 0 ? t("bundleFreeNext", target) : t("bundlePriceNext", { ...target, amount: format(cost) });
  }

  function add(choice: ShirtChoice) {
    if (!editing) return;
    onAdd(editing, choice);
    setEditing(null);
    slider.current?.swiper.slideTo(0, 0);
  }

  return (
    <section id="pair-shirts" aria-labelledby="recommendations-title" className="mx-auto max-w-7xl px-4 pb-12 text-ink sm:px-8 lg:pb-16 xl:px-0">
      <div className="mb-4 flex items-center justify-between gap-2 border-t border-gray-3 pt-6 sm:mb-6">
        <h2 id="recommendations-title" className="text-xl font-bold leading-tight tracking-tight sm:text-2xl">
          {copy.youMayAlsoLike}
        </h2>
        <div className="flex shrink-0 gap-1.5">
          {([["prev", copy.bundlePrevious], ["next", copy.bundleNext]] as const).map(([direction, label]) => (
            <button key={direction} type="button" id={`recommendations-${direction}`} aria-label={label}
              className="grid size-11 place-items-center rounded-full border border-gray-3 transition-colors enabled:hover:bg-ink enabled:hover:text-white disabled:opacity-30 [&.swiper-button-lock]:hidden">
              <svg aria-hidden="true" viewBox="0 0 24 24" className={`size-5 ${direction === "prev" ? "rotate-180" : ""}`}
                fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <Swiper
        ref={slider}
        modules={[Navigation, A11y]}
        navigation={{ prevEl: "#recommendations-prev", nextEl: "#recommendations-next" }}
        a11y={{ prevSlideMessage: copy.bundlePrevious, nextSlideMessage: copy.bundleNext }}
        slidesPerView={2.2}
        spaceBetween={12}
        breakpoints={{
          640: { slidesPerView: 3.2, spaceBetween: 16 },
          1024: { slidesPerView: 4, spaceBetween: 20 },
          1280: { slidesPerView: 5, spaceBetween: 20 },
        }}
      >
        {shelf.map((item, index) => (
          <SwiperSlide key={item.id} className="h-auto!">
            <PickCard item={item} index={index} offer={nextOffer(item.id)} onChoose={() => setEditing(item)} />
          </SwiperSlide>
        ))}
        <SwiperSlide>
          <Link href="/shop" onClick={() => trackGAEvent("bundle_shop_open", { shirt_count: preview.shirtCount })}
            className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border border-gray-3 bg-gray-1 p-3 text-center text-sm">
            <span>{copy.bundleNotFound}</span>
            <strong className="underline underline-offset-4">{copy.bundleShop} →</strong>
          </Link>
        </SwiperSlide>
      </Swiper>
      {editing && <ShirtDialog item={editing} offer={nextOffer(editing.id)} costOf={choice => costOf(editing, choice)}
        patchesEnabled={patchesEnabled} onAdd={add} onClose={() => setEditing(null)} />}
    </section>
  );
}
