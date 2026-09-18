import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/utils/formatePrice";

export default function HeroBannerItem({
  bannerItem,
  index = 0
}: {
  bannerItem: any;
  index?: number;
}) {
  // Alternate accent colors for visual variety
  const isFirst = index === 0;

  return (
    <div className="relative flex-1 w-full overflow-hidden transition-shadow duration-300 bg-white group rounded-2xl hover:shadow-lg">
      {/* Diagonal accent stripe */}
      <div
        className={`absolute top-0 left-0 w-2 h-full ${isFirst ? 'bg-coral' : 'bg-electric'}`}
        aria-hidden="true"
      />

      <div className="flex items-center justify-between h-full gap-4 p-5 pl-6">
        <div className="flex-1 min-w-0">
          {/* Label */}
          <span className={`inline-block px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase rounded-full mb-3 ${isFirst ? 'bg-coral/10 text-coral' : 'bg-electric/10 text-electric'}`}>
            Offerta Limitata
          </span>

          <h3 className="mb-2 text-lg font-bold leading-tight transition-colors font-display text-ink group-hover:text-electric line-clamp-2">
            <Link href={`/products/${bannerItem?.product?.slug}`}>
              {bannerItem.bannerName}
            </Link>
          </h3>

          {bannerItem?.subtitle && (
            <p className="mb-4 text-sm text-slate line-clamp-1">
              {bannerItem.subtitle}
            </p>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold font-display text-ink">
              {formatPrice(
                bannerItem?.product?.discountedPrice
                  ? bannerItem?.product?.discountedPrice
                  : bannerItem?.product?.price
              )}
            </span>
            {bannerItem?.product?.discountedPrice && (
              <span className="text-sm font-medium line-through text-slate">
                {formatPrice(bannerItem?.product?.price)}
              </span>
            )}
          </div>
        </div>

        {/* Product image */}
        <div className="relative flex-shrink-0">
          <div className="relative w-24 h-28 sm:w-28 sm:h-32 xl:w-32 xl:h-36">
            <Image
              src={bannerItem?.bannerImage}
              alt={bannerItem.bannerName || "Product"}
              fill
              className="object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </div>
      </div>

      {/* Hover arrow indicator */}
      <Link
        href={`/products/${bannerItem?.product?.slug}`}
        className="absolute bottom-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-ink/5 text-ink opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-ink hover:text-white"
        aria-label={`Vedi ${bannerItem.bannerName}`}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
        </svg>
      </Link>
    </div>
  );
}
