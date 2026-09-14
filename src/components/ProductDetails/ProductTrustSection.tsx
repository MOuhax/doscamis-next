"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { SwiperRef } from "swiper/react";
import { Swiper, SwiperSlide } from "swiper/react";

import "swiper/css";

const REVIEW_IMAGES = Array.from(
  { length: 6 },
  (_, index) => `/2tskits review screenshot${String(index + 1).padStart(2, "0")}.webp`
);

export default function ProductTrustSection() {
  const sliderRef = useRef<SwiperRef>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  const syncSliderState = () => {
    const swiper = sliderRef.current?.swiper;
    if (!swiper) return;

    setIsBeginning(swiper.isBeginning);
    setIsEnd(swiper.isEnd);
  };

  return (
    <section className="bg-white pb-14 lg:pb-20" aria-labelledby="customer-reviews-title">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
        <div className="mx-auto max-w-4xl">
          <Image
            src="/2tskits delivery.webp"
            alt="Garanzia 2tskits: 14 giorni e rimborso o sostituzione se il prodotto arriva con un difetto"
            width={1100}
            height={1150}
            sizes="(max-width: 896px) 100vw, 896px"
            className="h-auto w-full"
          />
          <p className="mx-auto mt-6 max-w-3xl text-center text-sm leading-6 text-slate sm:text-base sm:leading-7">
            Ti assistiamo in ogni fase del tuo acquisto. Garantiamo un prodotto di qualità e la tua
            completa soddisfazione. Dopo la conferma dell&apos;ordine, riceverai il codice di tracciamento
            per monitorare la spedizione in tempo reale.
          </p>
        </div>

        <div className="mt-14 flex items-center gap-4 sm:mt-18">
          <span className="h-px flex-1 bg-gray-4" aria-hidden="true" />
          <h2
            id="customer-reviews-title"
            className="shrink-0 text-center font-display text-xl font-bold uppercase tracking-tight text-ink sm:text-2xl"
          >
            Le vostre recensioni
          </h2>
          <span className="h-px flex-1 bg-gray-4" aria-hidden="true" />
        </div>

        <div className="relative mt-8">
          <Swiper
            ref={sliderRef}
            slidesPerView={1.15}
            spaceBetween={14}
            watchOverflow
            onAfterInit={syncSliderState}
            onSlideChange={syncSliderState}
            onResize={syncSliderState}
            breakpoints={{
              520: { slidesPerView: 1.7, spaceBetween: 16 },
              768: { slidesPerView: 2.6, spaceBetween: 18 },
              1024: { slidesPerView: 4, spaceBetween: 20 },
            }}
            aria-label="Recensioni dei clienti 2tskits"
          >
            {REVIEW_IMAGES.map((src, index) => (
              <SwiperSlide key={src} className="h-auto!">
                <figure className="h-full overflow-hidden rounded-2xl border border-gray-3 bg-mist shadow-sm">
                  <Image
                    src={src}
                    alt={`Recensione cliente 2tskits ${index + 1} di ${REVIEW_IMAGES.length}`}
                    width={index === 0 ? 296 : 820}
                    height={index === 0 ? 583 : 1600}
                    sizes="(max-width: 519px) 82vw, (max-width: 767px) 55vw, (max-width: 1023px) 38vw, 300px"
                    className="h-auto w-full"
                  />
                </figure>
              </SwiperSlide>
            ))}
          </Swiper>

          <button
            type="button"
            onClick={() => sliderRef.current?.swiper.slidePrev()}
            disabled={isBeginning}
            aria-label="Mostra le recensioni precedenti"
            className="absolute left-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-gray-3 bg-white/95 text-xl text-ink shadow-md transition hover:border-ink hover:bg-ink hover:text-white disabled:pointer-events-none disabled:opacity-0 sm:-left-5"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => sliderRef.current?.swiper.slideNext()}
            disabled={isEnd}
            aria-label="Mostra altre recensioni"
            className="absolute right-2 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-gray-3 bg-white/95 text-xl text-ink shadow-md transition hover:border-ink hover:bg-ink hover:text-white disabled:pointer-events-none disabled:opacity-0 sm:-right-5"
          >
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
