"use client";

import Image from "next/image";
import { A11y, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { useCopy } from "@/i18n/client";

import "swiper/css";
import "swiper/css/a11y";

// 02 is identical to 01. Header and chat heights vary between Instagram captures.
const reviews = [
  { id: "01", width: 704, height: 1394, header: 14, alt: "reviewDeliveredShirts" },
  { id: "03", width: 704, height: 1394, header: 14, alt: "reviewBlueShirts" },
  { id: "04", width: 704, height: 1381, header: 13.5, alt: "reviewStripedShirts" },
  { id: "05", width: 704, height: 1389, header: 16, alt: "reviewNapoli" },
  { id: "06", width: 736, height: 1406, header: 17, alt: "reviewRepeatOrder" },
] as const;

type Review = (typeof reviews)[number];

function Screenshot({ review }: { review: Review }) {
  const copy = useCopy();
  // Keep profile names and avatars out of the slides, leaving the message text intact.
  const chatEnd = review.id === "06" ? "58%" : "94%";
  return (
    <span className="relative block aspect-[20/37] overflow-hidden bg-white">
      <Image
        src={`/spanish-reviews/doscamis review${review.id}.webp`}
        alt={copy[review.alt]}
        width={review.width}
        height={review.height}
        unoptimized
        draggable={false}
        className="pointer-events-none block h-auto w-full select-none"
        style={{
          marginTop: `-${review.header}%`,
          clipPath: `polygon(12% 0, 100% 0, 100% 100%, 0 100%, 0 ${chatEnd}, 12% ${chatEnd})`,
        }}
      />
    </span>
  );
}

export default function CustomerReviews() {
  const copy = useCopy();

  return (
    <section aria-labelledby="customer-reviews-title" className="mx-auto max-w-7xl px-4 pb-14 sm:px-8 lg:pb-20 xl:px-6">
      <div className="flex items-center gap-4">
        <span className="h-px flex-1 bg-gray-4" aria-hidden="true" />
        <h2 id="customer-reviews-title" className="scroll-mt-32 text-center font-display text-xl font-bold uppercase tracking-tight text-ink sm:text-2xl">
          {copy.yourReviews}
        </h2>
        <span className="h-px flex-1 bg-gray-4" aria-hidden="true" />
      </div>

      <div className="relative mt-8">
        <Swiper
          modules={[Navigation, A11y]}
          navigation={{ prevEl: "#reviews-prev", nextEl: "#reviews-next" }}
          a11y={{ prevSlideMessage: copy.showPreviousReviews, nextSlideMessage: copy.showMoreReviews }}
          slidesPerView={2.3}
          spaceBetween={10}
          watchOverflow
          breakpoints={{
            520: { slidesPerView: 2.3, spaceBetween: 14 },
            768: { slidesPerView: 2.6, spaceBetween: 18 },
            1024: { slidesPerView: 4, spaceBetween: 20 },
          }}
        >
          {reviews.map(review => (
            <SwiperSlide key={review.id}>
              <figure className="overflow-hidden rounded-2xl border border-gray-3 bg-white shadow-sm">
                <Screenshot review={review} />
              </figure>
            </SwiperSlide>
          ))}
        </Swiper>
        {(["prev", "next"] as const).map(direction => (
          <button
            key={direction}
            id={`reviews-${direction}`}
            type="button"
            aria-label={direction === "prev" ? copy.showPreviousReviews : copy.showMoreReviews}
            className={`absolute top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-gray-3 bg-white/95 text-xl text-ink shadow-md transition hover:border-ink hover:bg-ink hover:text-white disabled:pointer-events-none disabled:opacity-0 ${direction === "prev" ? "left-2 sm:-left-5" : "right-2 sm:-right-5"}`}
          >
            {direction === "prev" ? "‹" : "›"}
          </button>
        ))}
      </div>
    </section>
  );
}
