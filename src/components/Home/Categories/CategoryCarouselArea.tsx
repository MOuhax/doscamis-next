"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { SwiperRef } from "swiper/react";

import { ChevronLeftIcon, ChevronRightIcon } from "@/assets/icons";
import "swiper/css";
import "swiper/css/navigation";
import SingleItem from "./SingleItem";
import { Category } from "@prisma/client";

export default function CategoryCarouselArea({
  categories,
}: {
  categories: Category[];
}) {
  const sliderRef = useRef<SwiperRef>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isEnd, setIsEnd] = useState(false);

  const handlePrev = useCallback(() => {
    if (!sliderRef.current?.swiper) return;
    sliderRef.current.swiper.slidePrev();
  }, []);

  const handleNext = useCallback(() => {
    if (!sliderRef.current?.swiper) return;
    sliderRef.current.swiper.slideNext();
  }, []);

  useEffect(() => {
    if (sliderRef.current) {
      // @ts-ignore
      sliderRef.current.swiper.init();
    }
  }, []);

  const onSlideChange = useCallback(() => {
    if (sliderRef.current?.swiper) {
      setCurrentIndex(sliderRef.current.swiper.activeIndex);
      setIsEnd(sliderRef.current.swiper.isEnd);
    }
  }, []);

  return (
    <div className="swiper categories-carousel common-carousel">
      {/* Section header */}
      <div className="flex items-end justify-between mb-10">
        <div>
          <span className="inline-block px-3 py-1 mb-3 text-xs font-semibold tracking-wider uppercase rounded-full text-electric bg-electric/10">
            Categories
          </span>
          <h2 className="text-2xl font-bold tracking-tight font-display text-ink xl:text-3xl">
            Browse by Category
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            className={`w-10 h-10 flex items-center justify-center rounded-full border border-gray-3 bg-white text-ink transition-all duration-200 hover:bg-ink hover:text-white hover:border-ink ${
              currentIndex === 0 ? "opacity-40 pointer-events-none" : ""
            }`}
            aria-label="Previous categories"
            disabled={currentIndex === 0}
          >
            <ChevronLeftIcon />
          </button>

          <button
            onClick={handleNext}
            className={`w-10 h-10 flex items-center justify-center rounded-full border border-gray-3 bg-white text-ink transition-all duration-200 hover:bg-ink hover:text-white hover:border-ink ${
              isEnd ? "opacity-40 pointer-events-none" : ""
            }`}
            aria-label="Next categories"
            disabled={isEnd}
          >
            <ChevronRightIcon />
          </button>
        </div>
      </div>

      <Swiper
        ref={sliderRef}
        slidesPerView={6}
        spaceBetween={16}
        onSlideChange={onSlideChange}
        breakpoints={{
          0: {
            slidesPerView: 2,
            spaceBetween: 12,
          },
          640: {
            slidesPerView: 3,
            spaceBetween: 16,
          },
          1000: {
            slidesPerView: 4,
            spaceBetween: 16,
          },
          1200: {
            slidesPerView: 6,
            spaceBetween: 20,
          },
        }}
      >
        {categories.length > 0 &&
          categories.map((item, key) => (
            <SwiperSlide key={key}>
              <SingleItem item={item} />
            </SwiperSlide>
          ))}
      </Swiper>
    </div>
  );
}
