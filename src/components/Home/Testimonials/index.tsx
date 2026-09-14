"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import SingleItem from "./SingleItem";
import testimonialsData from "./testimonialsData";
import { useTestimonialSwiper } from "./useTestimonialSwiper";
import { ChevronLeftIcon, ChevronRightIcon } from "@/assets/icons";

import "swiper/css";
import "swiper/css/navigation";

const BREAKPOINTS = {
  0: { slidesPerView: 1, spaceBetween: 16 },
  768: { slidesPerView: 2, spaceBetween: 20 },
  1200: { slidesPerView: 3, spaceBetween: 24 },
} as const;

const Testimonials = () => {
  const { sliderRef, handlePrev, handleNext, onSlideChange, currentIndex } =
    useTestimonialSwiper();

  return (
    <section className="relative py-16 overflow-hidden bg-mist">
      {/* Diagonal accent */}
      <div
        className="absolute top-0 left-0 w-1/3 h-32 bg-gradient-to-b from-white to-transparent skew-x-12 origin-top-left"
        aria-hidden="true"
      />

      <div className="relative w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
        {/* Section header */}
        <div className="flex flex-col gap-4 mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-block px-3 py-1 mb-3 text-xs font-semibold tracking-wider uppercase rounded-full text-electric bg-electric/10">
              Reviews
            </span>
            <h2 className="text-2xl font-bold tracking-tight font-display text-ink xl:text-3xl">
              What Our Customers Say
            </h2>
            <p className="mt-2 text-slate">Real feedback from real athletes</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className={`w-10 h-10 flex items-center justify-center rounded-full border border-gray-3 bg-white text-ink transition-all duration-200 hover:bg-ink hover:text-white hover:border-ink ${
                currentIndex === 0 ? "opacity-40 pointer-events-none" : ""
              }`}
              aria-label="Previous testimonials"
              disabled={currentIndex === 0}
            >
              <ChevronLeftIcon />
            </button>

            <button
              onClick={handleNext}
              className={`w-10 h-10 flex items-center justify-center rounded-full border border-gray-3 bg-white text-ink transition-all duration-200 hover:bg-ink hover:text-white hover:border-ink ${
                currentIndex === testimonialsData.length - 1 ? "opacity-40 pointer-events-none" : ""
              }`}
              aria-label="Next testimonials"
              disabled={currentIndex === testimonialsData.length - 1}
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>

        <Swiper
          className="testimonial-swiper"
          ref={sliderRef}
          slidesPerView={3}
          breakpoints={BREAKPOINTS}
          onSlideChange={onSlideChange}
        >
          {[...testimonialsData, ...testimonialsData, ...testimonialsData].map(
            (item, key) => (
              <SwiperSlide key={key}>
                <SingleItem testimonial={item} />
              </SwiperSlide>
            )
          )}
        </Swiper>
      </div>
    </section>
  );
};

export default Testimonials;
