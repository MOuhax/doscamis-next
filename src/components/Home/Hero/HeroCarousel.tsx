"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";

import "swiper/css/pagination";
import "swiper/css/effect-fade";
import "swiper/css";

import Image from "next/image";
import Link from "next/link";
import { IHeroSlider } from "@/types/hero";

const HeroCarousel = ({ sliders }: { sliders: any }) => {
  return (
    <Swiper
      spaceBetween={0}
      centeredSlides={true}
      effect="fade"
      autoplay={{
        delay: 4000,
        disableOnInteraction: false,
      }}
      pagination={{
        clickable: true,
        bulletClass: "hero-bullet",
        bulletActiveClass: "hero-bullet-active",
      }}
      modules={[Autoplay, Pagination, EffectFade]}
      className="hero-carousel"
    >
      {sliders?.map((slider: IHeroSlider, key: number) => (
        <SwiperSlide key={key}>
          <div className="relative flex flex-col-reverse items-center min-h-[420px] sm:min-h-[480px] lg:min-h-[520px] sm:flex-row">
            {/* Content */}
            <div className="relative z-10 flex-1 py-8 pl-6 pr-4 sm:py-12 lg:py-16 lg:pl-12">
              {/* Discount badge */}
              {slider?.discountRate && slider.discountRate > 0 && (
                <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 rounded-full bg-coral/10">
                  <span className="text-2xl font-bold font-display text-coral sm:text-3xl">
                    {slider.discountRate}%
                  </span>
                  <span className="text-xs font-semibold tracking-wider uppercase text-coral">
                    OFF
                  </span>
                </div>
              )}

              <h1 className="mb-4 text-2xl font-bold leading-tight tracking-tight font-display text-ink sm:text-3xl lg:text-4xl">
                <Link
                  href={`/products/${slider?.product?.slug}`}
                  className="transition-colors hover:text-electric"
                >
                  {slider?.product?.title}
                </Link>
              </h1>

              <p className="max-w-sm mb-8 text-base leading-relaxed text-slate">
                {slider?.product?.shortDescription?.slice(0, 120)}
              </p>

              <div className="flex items-center gap-4">
                <Link
                  href={`/products/${slider?.product?.slug}`}
                  className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold text-white transition-all duration-200 rounded-full bg-ink hover:bg-charcoal hover:shadow-lg hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-ink/20 focus:ring-offset-2"
                >
                  Acquista ora
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </Link>
                <Link
                  href={`/products/${slider?.product?.slug}`}
                  className="text-sm font-medium transition-colors text-slate hover:text-ink"
                >
                  Vedi dettagli
                </Link>
              </div>
            </div>

            {/* Image with diagonal clip */}
            <div className="relative flex items-center justify-center flex-1 h-full">
              {/* Diagonal background accent */}
              <div
                className="absolute inset-0 bg-gradient-to-br from-mist to-gray-1 -skew-x-6 origin-top-left"
                aria-hidden="true"
              />
              <div className="relative z-10 p-4 sm:p-8">
                <Image
                  src={slider?.sliderImage ? slider?.sliderImage! : "/no image"}
                  alt={slider?.product?.title || "Product"}
                  width={380}
                  height={460}
                  className="object-contain w-auto max-w-full h-auto max-h-[300px] sm:max-h-[380px] lg:max-h-[420px] drop-shadow-xl"
                  loading="eager"
                  priority={key === 0}
                />
              </div>
            </div>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default HeroCarousel;
