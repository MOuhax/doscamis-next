"use client";

import { useCart } from "@/hooks/useCart";
import { formatPrice } from "@/utils/formatePrice";
import Image from "next/image";
import { useState } from "react";
import toast from "react-hot-toast";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Thumbs, FreeMode } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import ProductTrustSection from "./ProductTrustSection";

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
const KIDS_SIZES = [
  { value: "16", label: "16 (3/4 ANNI)" },
  { value: "18", label: "18 (4/5 ANNI)" },
  { value: "20", label: "20 (5/6 ANNI)" },
  { value: "22", label: "22 (6/7 ANNI)" },
  { value: "24", label: "24 (7/8 ANNI)" },
  { value: "26", label: "26 (8/9 ANNI)" },
  { value: "28", label: "28 (10/13 ANNI)" },
];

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

export default function ProductDetails({ product }: { product: ProductDetailsData }) {
  // Check if this is a kids product (computed before hooks)
  const isKidsProduct = checkIsKidsProduct(product.category);

  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customName, setCustomName] = useState("");
  const [customNumber, setCustomNumber] = useState("");
  const [selectedSize, setSelectedSize] = useState(isKidsProduct ? "20" : "M");
  const { addItem, handleCartClick } = useCart();

  const currentPrice = product.discountedPrice ?? product.price;
  const comparisonPrice = product.discountedPrice ? product.price : Math.max(60, product.price);
  const canAddToCart = product.quantity > 0;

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

  const addToCart = () => {
    if (!canAddToCart) {
      toast.error("This product is out of stock.");
      return;
    }

    // Create unique ID for each size + customization combination
    const customizationSuffix = [
      selectedSize,
      customName.trim(),
      customNumber.trim(),
    ].filter(Boolean).join("-");
    const uniqueId = `${product.id}-${customizationSuffix}`;

    addItem({
      id: uniqueId,
      name: product.title,
      price: currentPrice,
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
    });
    toast.success(`${quantity} ${quantity === 1 ? "articolo aggiunto" : "articoli aggiunti"} al carrello.`);
    handleCartClick();
  };

  return (
    <main className="bg-white">
      <section className="py-4 lg:py-8">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-7 lg:px-9">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 xl:gap-12">
            {/* Image Gallery */}
            <div className="relative">
              {/* Buy 2 Get 3 badge - top left */}
              <span className="absolute left-1 top-1 z-10 rounded-md bg-[#000] px-2 py-1 text-xs uppercase text-white sm:left-1 sm:top-1 sm:text-sm">
                Buy 2 Get 3
              </span>

              {/* Discount badge - top right */}
              {comparisonPrice > currentPrice && (
                <span className="absolute right-1 top-1 z-10 rounded-md bg-[#ff6b6e] px-2 py-1 text-xs uppercase text-white sm:right-1 sm:top-1 sm:text-sm">
                  In sconto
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
                            alt={img.alt || `${product.title} - Image ${index + 1}`}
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
                            alt={img.alt || `Thumbnail ${index + 1}`}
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
                    alt={product.title}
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
            <div className="pt-0 lg:pt-0.5">
              <div className="flex flex-wrap items-center gap-3 text-sm text-charcoal sm:text-base">
                <span className="flex gap-1" aria-label="5 stelle su 5">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <span key={star} className="flex size-6 items-center justify-center bg-[#00b67a] text-base leading-none text-white">
                      ★
                    </span>
                  ))}
                </span>
                <span>Oltre <strong className="font-extrabold">10 000</strong> clienti soddisfatti</span>
              </div>

              <h1 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight text-[#282425] sm:text-3xl xl:text-[38px]">
                {product.title}
              </h1>

              <div className="mt-4 flex items-center gap-4 text-xl sm:text-2xl">
                {comparisonPrice > currentPrice && (
                  <span className="text-black line-through decoration-2">{formatPrice(comparisonPrice)}</span>
                )}
                <span className="font-medium text-[#ed234d]">{formatPrice(currentPrice)}</span>
              </div>

              <ul className="mt-6 space-y-3 text-base text-charcoal sm:text-lg">
                <li className="flex items-center gap-3"><span aria-hidden="true">✅</span> Spedizione gratis</li>
                <li className="flex items-center gap-3"><span aria-hidden="true">✅</span> Reso gratuito entro 30 gg</li>
              </ul>

              <div className="mt-6 rounded-2xl border border-[#9ee8bf] bg-[#edf9f2] px-5 py-5 text-[#09ad59] sm:px-6">
                <p className="text-base font-extrabold uppercase">Prendi 3 paga 2</p>
                <p className="mt-2 text-sm uppercase sm:text-base">Acquista 3 articoli ne paghi solo 2</p>
              </div>

              {/* Size Selection */}
              <div className="mt-8">
                <p className="text-base font-extrabold uppercase tracking-[0.08em] text-[#393536]">
                  {isKidsProduct ? "Taglia Bambino" : "Size"} : <span className="font-semibold">
                    {isKidsProduct
                      ? KIDS_SIZES.find(s => s.value === selectedSize)?.label || selectedSize
                      : selectedSize}
                  </span>
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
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
                          className={`rounded-md border bg-white px-4 py-2.5 text-base transition ${
                            isSelected
                              ? "border-black text-black ring-2 ring-black"
                              : "border-[#b9b9b9] text-charcoal hover:border-black"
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
                          className={`min-w-13 rounded-md border bg-white px-4 py-2.5 text-lg transition ${
                            isSelected
                              ? "border-black text-black ring-2 ring-black"
                              : "border-[#b9b9b9] text-charcoal hover:border-black"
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
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="text-base font-medium text-charcoal">
                  Nome
                  <input
                    type="text"
                    value={customName}
                    onChange={(event) => setCustomName(event.target.value)}
                    placeholder="Enter Nome"
                    className="mt-2 h-13 w-full rounded-xl border-[#d7d7d7] px-4 text-base placeholder:text-[#999] focus:border-black focus:ring-black"
                  />
                </label>
                <label className="text-base font-medium text-charcoal">
                  Numero
                  <input
                    type="text"
                    inputMode="numeric"
                    value={customNumber}
                    onChange={(event) => setCustomNumber(event.target.value.replace(/\D/g, "").slice(0, 2))}
                    placeholder="Enter Numero"
                    className="mt-2 h-13 w-full rounded-xl border-[#d7d7d7] px-4 text-base placeholder:text-[#999] focus:border-black focus:ring-black"
                  />
                </label>
              </div>

              {/* Quantity & Add to Cart */}
              <div className="mt-8 flex gap-3">
                <div className="grid h-14 w-24 shrink-0 grid-cols-[1fr_34px] overflow-hidden border border-gray-3 bg-white">
                  <span className="row-span-2 flex items-center justify-center text-lg text-slate">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.min(product.quantity, value + 1))}
                    disabled={!canAddToCart || quantity >= product.quantity}
                    className="border-b border-l border-gray-3 text-xl hover:bg-gray-1 disabled:opacity-40"
                    aria-label="Aumenta quantità"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    disabled={quantity === 1}
                    className="border-l border-gray-3 text-xl hover:bg-gray-1 disabled:opacity-40"
                    aria-label="Riduci quantità"
                  >
                    −
                  </button>
                </div>
                <button
                  type="button"
                  onClick={addToCart}
                  disabled={!canAddToCart}
                  className="h-14 flex-1 bg-[#ff6b6e] px-4 text-sm font-extrabold uppercase tracking-[0.2em] text-white transition hover:bg-[#ed565a] disabled:cursor-not-allowed disabled:bg-gray-4 sm:text-base"
                >
                  {canAddToCart ? "Aggiungi al carrello" : "Esaurito"}
                </button>
              </div>

              <div
                className="mt-7 flex items-center justify-center gap-2 text-center text-base font-medium uppercase text-[#393536] hover:text-black sm:text-lg"
              >
                <span aria-hidden="true">📋</span> Guida alle taglie adulto e bambino
              </div>

              {/* Payments */}
              <div className="mt-2 py-2">
                <Image
                  src="/2tskits official payments.png"
                  alt="Metodi di pagamento accettati: Visa, Mastercard, American Express, JCB, Discover, Diners Club e UnionPay"
                  width={808}
                  height={137}
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="mx-auto h-auto w-full max-w-[620px]"
                />
              </div>

              {/* Product detail accordions */}
              <div className="mt-2">
                <details className="group border border-b-0 border-gray-2 bg-white">
                  <summary className="flex min-h-16 list-none items-center gap-4 px-5 text-base font-medium uppercase text-[#393536] marker:hidden sm:text-lg [&::-webkit-details-marker]:hidden">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 6h11v10H3zM14 9h3l4 4v3h-7z" />
                      <circle cx="7" cy="18" r="2" />
                      <circle cx="17" cy="18" r="2" />
                    </svg>
                    <span className="flex-1">Spedizione</span>
                    <DetailChevron />
                  </summary>
                  <div className="border-t border-gray-2 px-5 py-4 text-sm leading-6 text-slate">
                    Spedizione gratuita con codice di tracciamento inviato dopo la conferma dell&apos;ordine.
                  </div>
                </details>

                <details className="group border border-b-0 border-gray-2 bg-white">
                  <summary className="flex min-h-16 list-none items-center gap-4 px-5 text-base font-medium uppercase text-[#393536] marker:hidden sm:text-lg [&::-webkit-details-marker]:hidden">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="m7 7-4 4 4 4M3 11h14M17 17l4-4-4-4M21 13H7" />
                    </svg>
                    <span className="flex-1">Resi e cambi</span>
                    <DetailChevron />
                  </summary>
                  <div className="border-t border-gray-2 px-5 py-4 text-sm leading-6 text-slate">
                    Puoi richiedere gratuitamente un reso o un cambio entro 30 giorni dalla consegna.
                  </div>
                </details>

                <details className="group border border-gray-2 bg-white">
                  <summary className="flex min-h-16 list-none items-center gap-4 px-5 text-base font-medium uppercase text-[#393536] marker:hidden sm:text-lg [&::-webkit-details-marker]:hidden">
                    <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center text-2xl font-semibold">€</span>
                    <span className="flex-1">Pagamenti</span>
                    <DetailChevron />
                  </summary>
                  <div className="border-t border-gray-2 px-5 py-4 text-sm leading-6 text-slate">
                    Pagamenti sicuri con tutte le principali carte mostrate qui sopra.
                  </div>
                </details>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ProductTrustSection />

      {/* Gallery Styles */}
      <style jsx global>{`
        .product-gallery-main .swiper-button-prev,
        .product-gallery-main .swiper-button-next {
          color: #282425;
          background: rgba(255, 255, 255, 0.9);
          width: 24px;
          height: 24px;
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
