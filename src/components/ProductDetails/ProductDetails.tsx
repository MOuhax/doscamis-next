"use client";
import { Link, usePrice, useCopy, useCatalogue } from "@/i18n/client";

import { useCart } from "@/hooks/useCart";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useTranslations } from "use-intl";
import type { ShopProduct } from "@/lib/productCard";
import { arrangePicks, nextShirtCost, previewBundle, resolvePatches, shirtLine, type ShirtChoice } from "@/lib/shirtBundle";
import { fixCase } from "@/lib/productSeo";
import { getSuggestedPatches } from "@/lib/patch-suggestions";
import BundlePicker from "./BundlePicker";
import { Printing, SizeOptions } from "./ShirtOptions";
import toast from "react-hot-toast";
import { trackEvent } from "@/lib/meta-pixel";
import { trackGAEvent } from "@/lib/ga";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Thumbs, FreeMode } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import ProductTrustSection from "./ProductTrustSection";
import SizeGuidePopup from "../SizeGuide/SizeGuidePopup";
import PatchSelector from "./PatchSelector";
import { isKidsProduct as isKidsVersion } from "@/utils/kids";
import BlackFridayOffer from "./BlackFridayOffer";
import { useLanguageTransfer } from "@/i18n/transfer";
import { PATCH_PRICE, type ProductPatch } from "@/lib/patches";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/thumbs";
import "swiper/css/free-mode";

const PLACEHOLDER_IMAGE = "/images/no-image.svg";

type Variant = {
  image: string | null;
  color: string;
  size: string;
  isDefault: boolean;
};

type ProductImage = {
  url: string;
  alt: string | null;
  order: number;
};

type Review = {
  id: string;
  name: string;
  comment: string;
  ratings: number;
  createdAt: string;
};

const DetailChevron = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="size-5 shrink-0 transition-transform group-open:rotate-90"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export type ProductDetailsData = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string | null;
  price: number;
  discountedPrice: number | null;
  quantity: number;
  sku: string | null;
  tags: string[];
  offers: string[];
  category: { title: string; slug: string } | null;
  productVariants: Variant[];
  productImages: ProductImage[];
  additionalInformation: { name: string; description: string }[];
  customAttributes: {
    attributeName: string;
    attributeValues: { id: string; title: string }[];
  }[];
  reviews: Review[];
  reviewCount: number;
};

// Adult sizes
const ADULT_SIZES = ["S", "M", "L", "XL", "XXL"];

// Helper to check if product is a kids product
function checkIsKidsProduct(category: { title: string; slug: string } | null): boolean {
  if (!category) return false;
  const title = category.title?.toLowerCase() || "";
  const slug = category.slug?.toLowerCase() || "";
  return title.includes("bambino") || title.includes("bambini") || title.includes("kids") ||
    slug.includes("bambino") || slug.includes("kids");
}

export default function ProductDetails({
  product,
  bundleProducts = [],
  patchUpsellEnabled = false,
}: {
  product: ProductDetailsData;
  bundleProducts?: ShopProduct[];
  patchUpsellEnabled?: boolean;
}) {
  const copy = useCopy();
  const formatPrice = usePrice();
  const catalogue = useCatalogue();
  const t = useTranslations();
  const KIDS_SIZES = ["16", "18", "20", "22", "24", "26", "28"];
  const sizePanel = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [photo, setPhoto] = useState(0);
  const zoom = useRef<HTMLDialogElement>(null);
  const zoomScroll = useRef<HTMLDivElement>(null);

  function enlargePhoto() {
    zoom.current?.showModal();
    const scroller = zoomScroll.current;
    if (scroller) {
      scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2;
      scroller.scrollTop = 0;
    }
  }
  useEffect(() => setMounted(true), []);

  // Check if this is a kids product (computed before hooks)
  const isKidsProduct = checkIsKidsProduct(product.category);
  // Youth shirts filed under a league keep their own size list but still belong to the kids side
  const isKids = isKidsVersion(product);

  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customName, setCustomName] = useState("");
  const [customNumber, setCustomNumber] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedPatches, setSelectedPatches] = useState<ProductPatch[]>([]);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const { addItem, handleCartClick, cartDetails } = useCart();

  const currentPrice = product.discountedPrice ?? product.price;
  // Only show a crossed-out price that the shirt really sold at (EU Omnibus rule)
  const comparisonPrice = product.price;
  const discountPercent = Math.round((1 - currentPrice / comparisonPrice) * 100);
  const canAddToCart = product.quantity > 0;

  // Track ViewContent event for Meta Pixel (client + server)
  useEffect(() => {
    trackEvent("ViewContent", {
      content_ids: [product.id],
      content_name: product.title,
      content_type: "product",
      value: currentPrice,
      currency: "EUR",
    });
    trackGAEvent("view_item", {
      currency: "EUR",
      value: currentPrice,
      items: [{ item_id: product.id, item_name: product.title, price: currentPrice, quantity: 1 }],
    });
  }, [product.id, product.title, currentPrice]);

  // Sort gallery images by order (0 = front, 1 = back, etc.)
  const galleryImages = product.productImages?.length
    ? [...product.productImages].sort((a, b) => a.order - b.order)
    : [];

  // Fallback to variant image if no gallery images
  const primaryImage = galleryImages[0]?.url
    || product.productVariants.find(v => v.isDefault)?.image
    || product.productVariants[0]?.image
    || PLACEHOLDER_IMAGE;

  // Get unique sizes from variants or use defaults
  const variantSizes = [...new Set(product.productVariants.map(v => v.size)
    .filter(size => size && size.toLowerCase() !== "default"))];
  const sizes = isKidsProduct ? KIDS_SIZES : variantSizes.length ? variantSizes : ADULT_SIZES;

  const cart = mounted ? Object.values(cartDetails) : [];
  const available = bundleProducts.filter(item => !cart.some(line => line.productId === item.id || line.slug === item.slug));
  const draft = [
    shirtLine({ ...product, image: primaryImage },
      { id: product.id, size: selectedSize, name: customName, number: customNumber }, quantity, selectedPatches),
  ];
  const preview = previewBundle(cart, draft);
  // The offer follows the real cart, so it always agrees with the side cart. With
  // an empty cart it counts the shirt on this page instead.
  const offerPreview = cart.length ? previewBundle(cart, []) : preview;
  const nextCosts = new Map<string, number>();
  if (cart.length && offerPreview.missing === 1 && offerPreview.target) {
    for (const item of available) nextCosts.set(item.id, nextShirtCost(cart, item.discountedPrice ?? item.price));
  }
  // Another size of this same shirt says nothing about which design comes next
  const shelf = arrangePicks(product, available,
    cart.filter(line => line.productId !== product.id).map(line => ({ title: line.name, slug: line.slug ?? "" })));

  const suggestedLine = (item: ShopProduct, choice: ShirtChoice) =>
    shirtLine(item, choice, 1, patchUpsellEnabled ? resolvePatches(choice.patches) : []);

  function addLine(line: ReturnType<typeof shirtLine>) {
    addItem(line);
    trackEvent("AddToCart", {
      content_ids: [line.productId],
      content_name: line.name,
      content_type: "product",
      value: line.price * line.quantity,
      currency: "EUR",
      quantity: line.quantity,
    });
  }

  function addSuggested(item: ShopProduct, choice: ShirtChoice) {
    const line = suggestedLine(item, choice);
    addLine(line);
    trackGAEvent("bundle_shirt_added", {
      item_id: item.id, from_item_id: product.id, patch_count: line.patches.length,
      position: shelf.findIndex(other => other.id === item.id), shirt_count: preview.inCart + 1,
    });
    handleCartClick();
  }
  const suggestions = patchUpsellEnabled ? getSuggestedPatches(product.title, product.category?.title) : [];

  useLanguageTransfer(`product:${product.id}`, {
    size: selectedSize, name: customName, number: customNumber, quantity,
    patches: selectedPatches.map(patch => patch.slug),
  }, draft => {
    if (sizes.includes(draft.size)) setSelectedSize(draft.size);
    if (typeof draft.name === "string") setCustomName(draft.name);
    if (typeof draft.number === "string" && /^\d{0,2}$/.test(draft.number)) setCustomNumber(draft.number);
    if (Number.isInteger(draft.quantity) && canAddToCart) {
      setQuantity(Math.max(1, Math.min(draft.quantity, product.quantity)));
    }
    if (patchUpsellEnabled && Array.isArray(draft.patches)) {
      setSelectedPatches(resolvePatches(draft.patches));
    }
  });

  const addToCart = () => {
    if (!canAddToCart) {
      toast.error(copy.productSoldOutAlt);
      return;
    }

    if (!selectedSize) {
      setSizeError(true);
      sizePanel.current?.scrollIntoView({ block: "center" });
      sizePanel.current?.querySelector<HTMLButtonElement>('[aria-pressed]')?.focus({ preventScroll: true });
      return;
    }

    draft.forEach(addLine);
    toast.success(`${preview.selected} ${preview.selected === 1 ? copy.itemAdded : copy.itemsAdded} ${copy.toYourCart}`);
    handleCartClick();
  };

  return (
    <main className="bg-white">
      <section className="py-2 lg:py-8">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-7 lg:px-9">
          <nav aria-label="Breadcrumb" className="mb-1.5 flex items-center gap-2 overflow-hidden text-xs font-medium text-slate lg:mb-4">
            <Link className="py-1 hover:underline" href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link className="py-1 hover:underline" href="/shop">{copy.products}</Link>
            {product.category && <>
              <span aria-hidden="true">/</span>
              <Link className="truncate py-1 hover:underline" href={`/categories/${product.category.slug}`}>{catalogue(product.category.title)}</Link>
            </>}
          </nav>
          <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 xl:gap-12">
            {/* Image Gallery */}
            <div className="relative min-w-0 font-product lg:sticky lg:top-32">
              {/* Discount badge */}
              {comparisonPrice > currentPrice && (
                <span className="absolute left-1 top-1 z-20 rounded-md bg-[#dc2626] px-2 py-1 text-[11px] font-bold uppercase tracking-[0.04em] text-white leading-[1.2]">
                  -{discountPercent}%
                </span>
              )}

              {/* Main Swiper */}
              {galleryImages.length > 1 ? (
                <>
                  <Swiper
                    modules={[Navigation, Pagination, Thumbs]}
                    navigation
                    onSlideChange={swiper => setPhoto(swiper.realIndex)}
                    pagination={{ clickable: true }}
                    thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                    className="h-[clamp(215px,32svh,345px)] w-full overflow-hidden bg-white product-gallery-main lg:h-auto lg:aspect-square"
                  >
                    {galleryImages.map((img, index) => (
                      <SwiperSlide key={index}>
                        <div className="flex h-full w-full items-center justify-center">
                          <Image
                            src={img.url}
                            alt={(img.alt && catalogue(img.alt)) || `${catalogue(product.title)} - Image ${index + 1}`}
                            width={760}
                            height={760}
                            priority={index === 0}
                            sizes="(max-width: 1023px) 100vw, 44vw"
                            className="h-full w-full object-contain"
                          />
                        </div>
                      </SwiperSlide>
                    ))}
                  </Swiper>

                  {/* Thumbnails */}
                  <Swiper
                    modules={[FreeMode, Thumbs]}
                    onSwiper={setThumbsSwiper}
                    spaceBetween={10}
                    slidesPerView={4}
                    freeMode
                    watchSlidesProgress
                    className="mt-4 product-gallery-thumbs"
                  >
                    {galleryImages.map((img, index) => (
                      <SwiperSlide key={index} className="cursor-pointer">
                        <div className="aspect-square overflow-hidden border-2 border-transparent hover:border-black transition-colors">
                          <Image
                            src={img.url}
                            alt={(img.alt && catalogue(img.alt)) || `Thumbnail ${index + 1}`}
                            width={150}
                            height={150}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </SwiperSlide>
                    ))}
                  </Swiper>
                </>
              ) : (
                /* Single image fallback */
                <div className="flex h-[clamp(215px,32svh,345px)] items-center justify-center overflow-hidden bg-white lg:aspect-square lg:h-auto">
                  <Image
                    src={primaryImage}
                    alt={catalogue(product.title)}
                    width={760}
                    height={760}
                    priority
                    sizes="(max-width: 1023px) 100vw, 44vw"
                    className="h-full w-full object-contain"
                  />
                </div>
              )}
              <button type="button" onClick={enlargePhoto} aria-label={copy.bundleZoom}
                className="absolute bottom-1 right-1 z-20 lg:bottom-auto lg:top-1 grid size-11 place-items-center rounded-full border border-gray-3 bg-white/90 text-ink">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6M7 10h6M10 7v6" />
                </svg>
              </button>
              <dialog ref={zoom} aria-label={copy.bundleZoom} className="m-auto max-h-[95dvh] w-[min(96vw,1000px)] max-w-none overflow-hidden rounded-xl bg-white backdrop:bg-ink/70">
                <button type="button" className="absolute right-2 top-2 z-10 grid size-11 place-items-center rounded-full bg-white text-2xl shadow" aria-label={copy.close} onClick={() => zoom.current?.close()}>×</button>
                <div ref={zoomScroll} className="max-h-[95dvh] overflow-auto overscroll-contain">
                  <Image src={galleryImages[photo]?.url || primaryImage} width={1000} height={1000}
                    alt={catalogue(product.title)} className="h-auto w-full min-w-[min(90dvh,1000px)] max-w-none object-contain" />
                </div>
              </dialog>
            </div>

            {/* Product Info */}
            <div className="min-w-0 font-product text-ink">
              <h1 className="text-xl font-bold leading-tight tracking-tight sm:text-2xl lg:text-[28px]">
                {catalogue(fixCase(product.title))}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="text-[22px] font-bold text-[#dc2626]">{formatPrice(currentPrice)}</span>
                {comparisonPrice > currentPrice && <s className="text-sm text-slate">{formatPrice(comparisonPrice)}</s>}
                <span className="ml-auto flex items-center gap-1.5 text-xs font-medium text-slate">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="M3 6h11v10H3zM14 9h3l4 4v3h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" />
                  </svg>
                  {copy.freeShipping}
                </span>
              </div>

              {canAddToCart && <BlackFridayOffer preview={offerPreview} />}

              <div ref={sizePanel} className="mt-1.5 scroll-mt-28">
                <div className="flex min-h-10 items-center justify-between gap-2">
                  <p className="text-sm font-bold">{isKidsProduct ? copy.kidsSize : copy.size}</p>
                  <button type="button" onClick={() => setShowSizeGuide(true)} className="min-h-10 text-xs font-semibold underline underline-offset-4">
                    {copy.sizeGuide}
                  </button>
                </div>
                <SizeOptions sizes={sizes} selected={selectedSize}
                  onSelect={size => { setSelectedSize(size); setSizeError(false); }} />
                {sizeError && <p role="alert" className="mt-2 text-sm font-semibold text-[#b42318]">{copy.selectASize}</p>}
              </div>

              <Printing name={customName} number={customNumber} onName={setCustomName} onNumber={setCustomNumber} />

              {patchUpsellEnabled && canAddToCart && (
                <details className="group mt-3 rounded-xl border border-gray-3 bg-white">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2 px-3 marker:hidden [&::-webkit-details-marker]:hidden">
                    <span className="flex -space-x-2" aria-hidden="true">
                      {(selectedPatches.length ? selectedPatches : suggestions).slice(0, 3).map(patch => (
                        <Image key={patch.slug} src={patch.image} alt="" width={30} height={30} className="size-8 rounded-full border border-gray-3 bg-white object-contain p-1" />
                      ))}
                    </span>
                    <span className="flex-1 text-xs font-bold">{selectedPatches.length ? `${selectedPatches.length} ${selectedPatches.length === 1 ? copy.patchAdded : copy.patchesAdded}` : copy.bundlePatch}</span>
                    <span className="text-xs font-semibold text-slate">+{formatPrice(PATCH_PRICE * (selectedPatches.length || 1))} {selectedPatches.length ? copy.perShirt : copy.each}</span>
                    <DetailChevron />
                  </summary>
                  <PatchSelector productId={product.id} productTitle={product.title} categoryTitle={product.category?.title}
                    selected={selectedPatches} onChange={patches => {
                      setSelectedPatches(patches);
                      trackGAEvent("patch_selection", { item_id: product.id, patch_count: patches.length });
                    }} />
                </details>
              )}

              {canAddToCart && (
                <div className="mt-3 flex items-center justify-between gap-2 text-sm font-semibold">
                  {copy.quantity}
                  <div className="flex h-11 items-center rounded-xl border border-gray-3 bg-white">
                    <button type="button" className="size-11 text-lg disabled:opacity-35" aria-label={copy.decreaseQuantity}
                      onClick={() => setQuantity(value => Math.max(1, value - 1))} disabled={quantity === 1}>−</button>
                    <span className="min-w-6 text-center tabular-nums">{quantity}</span>
                    <button type="button" className="size-11 text-lg disabled:opacity-35" aria-label={copy.increaseQuantity}
                      onClick={() => setQuantity(value => Math.min(product.quantity, value + 1))} disabled={quantity >= product.quantity}>+</button>
                  </div>
                </div>
              )}

              {available.length > 0 && canAddToCart && (
                <BundlePicker shelf={shelf} preview={offerPreview} nextCosts={nextCosts} onAdd={addSuggested}
                  costOf={(item, choice) => previewBundle(cart, [suggestedLine(item, choice)]).addedCost} patchesEnabled={patchUpsellEnabled} />
              )}

              {!canAddToCart && bundleProducts.length > 0 && (
                <section className="mt-5 border-t border-gray-3 pt-3">
                  <h2 className="mb-2 text-lg font-bold">{copy.bundleAlternatives}</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {bundleProducts.slice(0, 4).map(item => (
                      <Link key={item.id} href={`/products/${item.slug}`} className="text-sm font-semibold">
                        <Image src={item.image} width={220} height={220} alt="" className="mb-2 aspect-square w-full rounded-lg object-contain" />
                        {catalogue(fixCase(item.title))} · {formatPrice(item.discountedPrice ?? item.price)}
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* Leave space for the floating WhatsApp button until the page gutter is wide enough. */}
              <div className="sticky bottom-0 z-40 -mx-4 mt-3 border-t border-gray-3 bg-white pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-4 pr-[82px] pt-2 shadow-[0_-4px_18px_#0f1f390a] sm:-mx-7 sm:pl-7 sm:pr-[92px] lg:mx-0 lg:pl-0 lg:pr-14 min-[1320px]:pr-0">
                {canAddToCart && (
                  <div aria-live="polite" className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 text-[11px] font-semibold text-slate">
                    <span>{preview.inCart > 0 && `${t("bundleCart", { count: preview.inCart })} + `}{t("bundleSelected", { count: preview.selected })}</span>
                    {preview.saving > 0 && <strong className="text-[#087451]">{t("bundleSave", { amount: formatPrice(preview.saving) })}</strong>}
                    {preview.saving < 0 && <p className="mt-1 w-full font-normal leading-4">{t("bundleRepriced", { amount: formatPrice(-preview.saving) })}</p>}
                  </div>
                )}
                <button type="button" onClick={addToCart} disabled={!canAddToCart}
                  className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#dc2626] px-2 py-2 text-[13px] font-bold text-white transition hover:bg-[#be123c] disabled:cursor-not-allowed disabled:bg-gray-4 min-[380px]:text-sm">
                  {canAddToCart ? <>
                    <span>{copy.addToCart}</span>
                    <span className="whitespace-nowrap border-l border-white/40 pl-2">
                      <span className="sr-only">{copy.bundleEstimate} </span>{formatPrice(preview.addedCost)}
                    </span>
                  </> : copy.soldOut}
                </button>
              </div>

              {/* Payments */}
              <div className="mt-4 py-2">
                <Image
                  src="/2tskits official payments.png"
                  alt={copy.weAcceptVisaMastercardAmericanExpressJCB}
                  width={808}
                  height={137}
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="mx-auto h-auto w-full max-w-[520px]"
                />
              </div>

              {/* Product detail accordions */}
              <div className="mt-3">
                <details className="group border-t border-[#e5e7eb] bg-white">
                  <summary className="flex min-h-12 list-none items-center gap-3 text-[13px] font-medium uppercase tracking-[0.02em] text-[#000] marker:hidden [&::-webkit-details-marker]:hidden">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 6h11v10H3zM14 9h3l4 4v3h-7z" />
                      <circle cx="7" cy="18" r="2" />
                      <circle cx="17" cy="18" r="2" />
                    </svg>
                    <span className="flex-1">{copy.shipping}</span>
                    <DetailChevron />
                  </summary>
                  <div className="border-t border-[#e5e7eb] py-3 text-[13px] leading-[1.5] text-[#475467]">
                    <p>
                      {copy.standardDeliveryIsFreeExpressShippingTak}
                    </p>
                    <p className="mt-2">
                      <Link
                        href="/politica-di-spedizione"
                        className="font-semibold underline decoration-1 underline-offset-4 hover:text-[#000]"
                      >
                        {copy.shippingDetails}
                      </Link>{" "}
                      ·{" "}
                      <Link
                        href="/order-tracking"
                        className="font-semibold underline decoration-1 underline-offset-4 hover:text-[#000]"
                      >
                        {copy.trackYourOrder}
                      </Link>
                    </p>
                  </div>
                </details>

                <details className="group border-t border-[#e5e7eb] bg-white">
                  <summary className="flex min-h-12 list-none items-center gap-3 text-[13px] font-medium uppercase tracking-[0.02em] text-[#000] marker:hidden [&::-webkit-details-marker]:hidden">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="m7 7-4 4 4 4M3 11h14M17 17l4-4-4-4M21 13H7" />
                    </svg>
                    <span className="flex-1">{copy.returnsAndExchanges}</span>
                    <DetailChevron />
                  </summary>
                  <div className="border-t border-[#e5e7eb] py-3 text-[13px] leading-[1.5] text-[#475467]">
                    <p>
                      {copy.youCanReturnItemsWithin14DaysOfDeliveryY}
                    </p>
                    <p className="mt-2">
                      <Link
                        href="/resi-e-rimborsi"
                        className="font-semibold underline decoration-1 underline-offset-4 hover:text-[#000]"
                      >
                        {copy.returnsAndRefundsAlt}
                      </Link>{" "}
                      ·{" "}
                      <Link
                        href="/contact"
                        className="font-semibold underline decoration-1 underline-offset-4 hover:text-[#000]"
                      >
                        {copy.requestAReturn}
                      </Link>
                    </p>
                  </div>
                </details>

                <details className="group border-y border-[#e5e7eb] bg-white">
                  <summary className="flex min-h-12 list-none items-center gap-3 text-[13px] font-medium uppercase tracking-[0.02em] text-[#000] marker:hidden [&::-webkit-details-marker]:hidden">
                    <span aria-hidden="true" className="flex size-5 shrink-0 items-center justify-center text-[18px] font-semibold">€</span>
                    <span className="flex-1">{copy.payments}</span>
                    <DetailChevron />
                  </summary>
                  <div className="border-t border-[#e5e7eb] py-3 text-[13px] leading-[1.5] text-[#475467]">
                    <p>
                      {copy.paySecurelyWithApplePayMastercardPayPalA}
                    </p>
                    <p className="mt-2">
                      <Link
                        href="/faq#pagamenti"
                        className="font-semibold underline decoration-1 underline-offset-4 hover:text-[#000]"
                      >
                        {copy.paymentFAQs}
                      </Link>
                    </p>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ProductTrustSection />

      {/* Size Guide Popup */}
      <SizeGuidePopup
        isOpen={showSizeGuide}
        onClose={() => setShowSizeGuide(false)}
        audience={isKids ? "kids" : "adult"}
      />

      {/* Gallery Styles */}
      <style jsx global>{`
        @media (max-width: 1023px) {
          .product-gallery-thumbs { display: none !important; }
          .product-gallery-main .swiper-slide { padding-bottom: 18px; }
          .product-gallery-main .swiper-pagination { bottom: 0 !important; }
        }
        .product-gallery-main .swiper-button-prev,
        .product-gallery-main .swiper-button-next {
          color: #282425;
          background: rgba(255, 255, 255, 0.9);
          width: 40px;
          height: 40px;
          border-radius: 50%;
        }
        .product-gallery-main .swiper-button-prev:after,
        .product-gallery-main .swiper-button-next:after {
          font-size: 18px;
          font-weight: bold;
        }
        .product-gallery-main .swiper-pagination-bullet {
          background: #282425;
          opacity: 0.3;
        }
        .product-gallery-main .swiper-pagination-bullet-active {
          opacity: 1;
        }
        .product-gallery-thumbs .swiper-slide-thumb-active > div {
          border-color: #282425 !important;
        }
      `}</style>
    </main>
  );
}
