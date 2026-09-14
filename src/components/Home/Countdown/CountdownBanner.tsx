"use client";
import Image from "next/image";
import Link from "next/link";
import { CountdownTimer } from "./CountdownTimer";
import { Countdown } from "@prisma/client";

interface CountdownBannerProps {
  data: Countdown & { product: { title: string } };
}

const CountdownBanner = ({ data }: CountdownBannerProps) => {
  if (!data) return null;

  return (
    <section className="relative py-16 overflow-hidden bg-white">
      <div className="w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink to-charcoal">
          {/* Diagonal accent pattern */}
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: `repeating-linear-gradient(
                45deg,
                transparent,
                transparent 60px,
                rgba(255,255,255,0.1) 60px,
                rgba(255,255,255,0.1) 120px
              )`
            }}
            aria-hidden="true"
          />

          {/* Coral accent glow */}
          <div
            className="absolute top-0 right-0 w-96 h-96 rounded-full bg-coral/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-center gap-8 p-8 lg:flex-row lg:p-12 xl:p-16">
            {/* Content */}
            <div className="relative z-10 flex-1 text-center lg:text-left">
              <span className="inline-block px-4 py-1.5 mb-4 text-xs font-semibold tracking-wider uppercase rounded-full bg-electric text-white">
                {data.subtitle || "Limited Time"}
              </span>

              <h2 className="mb-4 text-3xl font-bold tracking-tight text-white font-display lg:text-4xl xl:text-5xl">
                {data.title}
              </h2>

              <p className="mb-8 text-lg text-white/70">
                {data?.product?.title}
              </p>

              <CountdownTimer />

              <Link
                href="/shop-with-sidebar"
                className="inline-flex items-center gap-2 px-8 py-4 mt-8 text-sm font-semibold transition-all duration-200 rounded-full bg-electric text-white hover:bg-blue hover:shadow-lg hover:-translate-y-0.5"
              >
                Check it Out
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            </div>

            {/* Product image */}
            {data.countdownImage && (
              <div className="relative flex-shrink-0">
                <div className="relative">
                  {/* Glow effect behind image */}
                  <div
                    className="absolute inset-0 rounded-full bg-white/10 blur-2xl scale-75"
                    aria-hidden="true"
                  />
                  <Image
                    src={data.countdownImage}
                    alt={data?.product?.title || "Product"}
                    width={380}
                    height={440}
                    className="relative object-contain drop-shadow-2xl"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CountdownBanner;
