"use client";
import { Link, usePrice, useCopy, useCatalogue } from "@/i18n/client";

import { useCart } from "@/hooks/useCart";
import Image from "next/image";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { trackEvent } from "@/lib/meta-pixel";
import { trackGAEvent } from "@/lib/ga";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Thumbs, FreeMode } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import ProductTrustSection from "./ProductTrustSection";
import SizeGuidePopup from "../SizeGuide/SizeGuidePopup";
import PatchSelector from "./PatchSelector";
import AudienceSwitch, { type Counterpart } from "./AudienceSwitch";
import { isKidsProduct as isKidsVersion } from "@/utils/kids";
import BlackFridayOffer from "./BlackFridayOffer";
import { useLanguageTransfer } from "@/i18n/transfer";
import { getPatchBySlug, MAX_PATCHES_PER_ITEM, PATCH_PRICE, type ProductPatch } from "@/lib/patches";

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

// Kids sizes with age labels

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
  counterpart = null,
  patchUpsellEnabled = false,
}: {
  product: ProductDetailsData;
  // The adult or kids version of this shirt, when the shop sells both
  counterpart?: Counterpart | null;
  patchUpsellEnabled?: boolean;
}) {
  const copy = useCopy();
  const formatPrice = usePrice();
  const catalogue = useCatalogue();
  const KIDS_SIZES = [
    { value: "16", label: copy.label1634YEARS },
    { value: "18", label: copy.label1845YEARS },
    { value: "20", label: copy.label2056YEARS },
    { value: "22", label: copy.label2267YEARS },
    { value: "24", label: copy.label2478YEARS },
    { value: "26", label: copy.label2689YEARS },
    { value: "28", label: copy.label281013YEARS },
  ];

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
  const { addItem, handleCartClick } = useCart();

  const currentPrice = product.discountedPrice ?? product.price;
  const configuredUnitPrice = currentPrice + selectedPatches.length * PATCH_PRICE;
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
  const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
  const variantSizes = [...new Set(
    product.productVariants
      .map(v => v.size)
      .filter(s => s && s.toLowerCase() !== "default")
  )].sort((a, b) => {
    const aIndex = sizeOrder.indexOf(a.toUpperCase());
    const bIndex = sizeOrder.indexOf(b.toUpperCase());
    return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
  });

  // Use variant sizes if available, otherwise use defaults based on product type
  const sizes = variantSizes.length > 0 ? variantSizes : (isKidsProduct ? KIDS_SIZES.map(s => s.value) : ADULT_SIZES);

  useLanguageTransfer(`product:${product.id}`, {
    size: selectedSize, name: customName, number: customNumber, quantity,
    patches: selectedPatches.map(patch => patch.slug),
  }, draft => {
    const availableSizes = isKidsProduct ? KIDS_SIZES.map(s => s.value) : sizes;
    if (availableSizes.includes(draft.size)) setSelectedSize(draft.size);
    if (typeof draft.name === "string") setCustomName(draft.name);
    if (typeof draft.number === "string" && /^\d{0,2}$/.test(draft.number)) setCustomNumber(draft.number);
    if (Number.isInteger(draft.quantity) && canAddToCart) {
      setQuantity(Math.max(1, Math.min(draft.quantity, product.quantity)));
    }
    if (patchUpsellEnabled && Array.isArray(draft.patches)) {
      const patches = [...new Set(draft.patches)].slice(0, MAX_PATCHES_PER_ITEM)
        .map(getPatchBySlug).filter((patch): patch is ProductPatch => Boolean(patch));
      setSelectedPatches(patches);
    }
  });

  const addToCart = () => {
    if (!canAddToCart) {
      toast.error(copy.productSoldOutAlt);
      return;
    }

    if (!selectedSize) {
      toast.error(copy.selectASize);
      return;
    }

    // Create unique ID for each size + customization combination
    const customizationSuffix = [
      selectedSize,
      customName.trim(),
      customNumber.trim(),
      ...selectedPatches.map((patch) => patch.slug).sort(),
    ].filter(Boolean).join("-");
    const uniqueId = `${product.id}-${customizationSuffix}`;

    addItem({
      id: uniqueId,
      productId: product.id,
      name: product.title,
      price: configuredUnitPrice,
      basePrice: currentPrice,
      quantity,
      currency: "eur",
      image: primaryImage,
      slug: product.slug,
      availableQuantity: product.quantity,
      color: "",
      size: selectedSize,
      attribute: {
        ...(customName.trim() && { name: customName.trim() }),
        ...(customNumber.trim() && { number: customNumber.trim() }),
      },
      patches: selectedPatches,
    });

    // Track AddToCart event for Meta Pixel (client + server)
    trackEvent("AddToCart", {
      content_ids: [product.id],
      content_name: product.title,
      content_type: "product",
      value: configuredUnitPrice * quantity,
      currency: "EUR",
      quantity,
    });

    toast.success(`${quantity} ${quantity === 1 ? copy.itemAdded : copy.itemsAdded} ${copy.toYourCart}`);
    handleCartClick();
  };

  return (
    <main className="bg-white">
      <section className="py-4 lg:py-8">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-7 lg:px-9">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 xl:gap-12">
            {/* Image Gallery */}
            <div className="relative min-w-0 font-product">
              {/* Saldi badge - top left */}
              <span className="absolute left-2 top-2 z-20 rounded bg-[#0f1f39] px-2 py-1 text-[11px] font-bold uppercase tracking-[0.04em] text-white leading-[1.2]">
                {copy.christmas} <span className="text-[#73d5fc]">{copy.special}</span>
              </span>

              {/* Discount badge - top right */}
              {comparisonPrice > currentPrice && (
                <span className="absolute right-2 top-2 z-20 rounded bg-[#dc2626] px-2 py-1 text-[11px] font-bold uppercase tracking-[0.04em] text-white leading-[1.2]">
                  -{discountPercent}%
                </span>
              )}

              {/* Main Swiper */}
              {galleryImages.length > 1 ? (
                <>
                  <Swiper
                    modules={[Navigation, Pagination, Thumbs]}
                    navigation
                    pagination={{ clickable: true }}
                    thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                    className="aspect-square w-full overflow-hidden bg-white product-gallery-main"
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
                <div className="flex aspect-square items-center justify-center overflow-hidden bg-white">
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
            </div>

            {/* Product Info */}
            <div className="min-w-0 pt-0 font-product lg:pt-0.5">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#475467]">
                <span className="flex gap-0.5" aria-label={copy.label5OutOf5Stars}>
                  {[0, 1, 2, 3, 4].map((star) => (
                    <span key={star} className="flex size-5 items-center justify-center bg-[#00b67a] text-[11px] leading-none text-white">
                      ★
                    </span>
                  ))}
                </span>
                <span className="leading-tight">{copy.over} <strong className="font-bold">5000</strong> {copy.happyCustomers}</span>
              </div>

              <h1 className="mt-3 text-[22px] font-bold leading-[1.2] tracking-[-0.01em] text-[#000] sm:text-[26px] lg:text-[28px]">
                {catalogue(product.title)}
              </h1>

              <div className="mt-3 flex items-baseline gap-3">
                {comparisonPrice > currentPrice && (
                  <span className="text-[18px] text-black/70 line-through sm:text-[20px]">{formatPrice(comparisonPrice)}</span>
                )}
                <span className="text-[22px] font-medium text-[#dc2626] sm:text-[24px]">{formatPrice(currentPrice)}</span>
              </div>

              <ul className="mt-5 space-y-2 text-[14px] text-[#475467]">
                <li className="flex items-center gap-2"><span aria-hidden="true">✅</span> {copy.freeShipping}</li>
                <li className="flex items-center gap-2"><span aria-hidden="true">✅</span> {copy.label14DayReturns}</li>
              </ul>

              <BlackFridayOffer />

              {counterpart && (
                <AudienceSwitch
                  current={{ slug: product.slug, title: product.title, price: currentPrice, isKids }}
                  other={counterpart}
                />
              )}

              {/* Size Selection */}
              <div className="mt-6">
                <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#000]">
                  {isKidsProduct ? copy.kidsSize : copy.size}: <span className="font-medium">
                    {selectedSize
                      ? (isKidsProduct
                          ? KIDS_SIZES.find(s => s.value === selectedSize)?.label || selectedSize
                          : selectedSize)
                      : copy.select}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {isKidsProduct ? (
                    // Kids sizes with age labels
                    KIDS_SIZES.map((sizeObj) => {
                      const isSelected = selectedSize === sizeObj.value;
                      return (
                        <button
                          key={sizeObj.value}
                          type="button"
                          onClick={() => setSelectedSize(sizeObj.value)}
                          aria-pressed={isSelected}
                          className={`rounded border bg-white px-3 py-2 text-[13px] font-medium transition ${
                            isSelected
                              ? "border-black text-black"
                              : "border-[#d0d5dd] text-[#475467] hover:border-[#000]"
                          }`}
                        >
                          {sizeObj.label}
                        </button>
                      );
                    })
                  ) : (
                    // Adult sizes
                    (sizes.length ? sizes : ADULT_SIZES).map((size) => {
                      const isSelected = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          aria-pressed={isSelected}
                          className={`min-w-11 rounded border bg-white px-3 py-2 text-[14px] font-medium transition ${
                            isSelected
                              ? "border-black text-black"
                              : "border-[#d0d5dd] text-[#475467] hover:border-[#000]"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Customization */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <label className="text-[13px] font-medium text-[#000]">
                  {copy.name}
                  <input
                    type="text"
                    value={customName}
                    onChange={(event) => setCustomName(event.target.value)}
                    placeholder={copy.enterName}
                    className="mt-1.5 h-11 w-full rounded-lg border-[#d0d5dd] px-3 text-[14px] placeholder:text-[#98a2b3] focus:border-[#000] focus:ring-[#000]"
                  />
                </label>
                <label className="text-[13px] font-medium text-[#000]">
                  {copy.number}
                  <input
                    type="text"
                    inputMode="numeric"
                    value={customNumber}
                    onChange={(event) => setCustomNumber(event.target.value.replace(/\D/g, "").slice(0, 2))}
                    placeholder={copy.enterNumber}
                    className="mt-1.5 h-11 w-full rounded-lg border-[#d0d5dd] px-3 text-[14px] placeholder:text-[#98a2b3] focus:border-[#000] focus:ring-[#000]"
                  />
                </label>
              </div>

              {patchUpsellEnabled && (
                <PatchSelector
                  productTitle={product.title}
                  categoryTitle={product.category?.title}
                  selected={selectedPatches}
                  onChange={setSelectedPatches}
                />
              )}

              {/* Quantity & Add to Cart */}
              <div className="mt-6 flex gap-2">
                <div className="grid h-11 w-20 shrink-0 grid-cols-[1fr_28px] overflow-hidden rounded border border-[#d0d5dd] bg-white">
                  <span className="row-span-2 flex items-center justify-center text-[14px] font-medium text-[#000]">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.min(product.quantity, value + 1))}
                    disabled={!canAddToCart || quantity >= product.quantity}
                    className="border-b border-l border-[#d0d5dd] text-[16px] hover:bg-gray-1 disabled:opacity-40"
                    aria-label={copy.increaseQuantity}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    disabled={quantity === 1}
                    className="border-l border-[#d0d5dd] text-[16px] hover:bg-gray-1 disabled:opacity-40"
                    aria-label={copy.decreaseQuantity}
                  >
                    −
                  </button>
                </div>
                <button
                  type="button"
                  onClick={addToCart}
                  disabled={!canAddToCart}
                  className="h-11 flex-1 rounded bg-[#dc2626] px-4 text-[13px] font-bold uppercase tracking-[0.1em] text-white transition hover:bg-[#be123c] disabled:cursor-not-allowed disabled:bg-gray-4"
                >
                  {canAddToCart
                    ? `${copy.addToCart} · ${formatPrice(configuredUnitPrice * quantity)}`
                    : copy.soldOut}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowSizeGuide(true)}
                className="mt-5 flex w-full items-center justify-center gap-1.5 text-center text-[13px] font-medium uppercase tracking-[0.02em] text-[#475467] transition hover:text-[#000]"
              >
                <span aria-hidden="true">📋</span> {isKids ? copy.kidsSizeGuide : copy.adultSizeGuide}
              </button>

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
