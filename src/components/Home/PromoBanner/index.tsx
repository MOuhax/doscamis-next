import Image from "next/image";
import Link from "next/link";

const PromoBanner = () => {
  return (
    <section className="relative py-16 overflow-hidden bg-mist">
      <div className="w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
        {/* Large featured promo */}
        <div className="relative mb-8 overflow-hidden rounded-3xl bg-ink">
          {/* Diagonal accent pattern */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `repeating-linear-gradient(
                -45deg,
                transparent,
                transparent 40px,
                rgba(255,255,255,0.1) 40px,
                rgba(255,255,255,0.1) 80px
              )`
            }}
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-center gap-8 p-8 lg:flex-row lg:p-12">
            {/* Content */}
            <div className="relative z-10 flex-1 text-center lg:text-left">
              <span className="inline-block px-4 py-1.5 mb-4 text-xs font-semibold tracking-wider uppercase rounded-full bg-coral text-white">
                Offerta Flash
              </span>

              <h2 className="mb-4 text-3xl font-bold tracking-tight text-white font-display lg:text-4xl xl:text-5xl">
                Fino al <span className="text-coral">30%</span> di SCONTO
              </h2>

              <p className="max-w-md mb-8 text-lg text-white/70">
                Kit calcio premium a prezzi imbattibili. Offerta limitata su articoli selezionati.
              </p>

              <Link
                href="/shop-with-sidebar"
                className="inline-flex items-center gap-2 px-8 py-4 text-sm font-semibold transition-all duration-200 rounded-full bg-coral text-white hover:bg-coral-dark hover:shadow-lg hover:-translate-y-0.5"
              >
                Vai alle offerte
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </Link>
            </div>

            {/* Image */}
            <div className="relative flex-shrink-0">
              <Image
                src="/images/promo/promo-01.png"
                alt="Featured product"
                width={400}
                height={400}
                className="object-contain drop-shadow-2xl"
              />
            </div>
          </div>
        </div>

        {/* Two smaller promos */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Promo 1 */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#DBF4F3] to-[#c5ebe9]">
            <div className="relative flex items-center justify-between p-6 lg:p-8">
              <div className="relative z-10">
                <span className="text-sm font-medium text-teal-dark">Attrezzatura Fitness</span>
                <h3 className="mt-2 mb-3 text-xl font-bold font-display text-ink lg:text-2xl">
                  Allenati a Casa
                </h3>
                <p className="mb-6 font-semibold text-teal">Sconto fisso del 20%</p>
                <Link
                  href="/categories/fitness"
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 rounded-full bg-teal hover:bg-teal-dark"
                >
                  Acquista ora
                </Link>
              </div>
              <div className="relative w-32 h-32 lg:w-40 lg:h-40">
                <Image
                  src="/images/products/product-7-bg-1.png"
                  alt="Fitness equipment"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </div>

          {/* Promo 2 */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFECE1] to-[#ffdcc8]">
            <div className="relative flex items-center justify-between p-6 lg:p-8">
              <div className="relative z-10">
                <span className="text-sm font-medium text-orange-dark">Accessori</span>
                <h3 className="mt-2 mb-3 text-xl font-bold font-display text-ink lg:text-2xl">
                  Fino al <span className="text-orange">40%</span> di sconto
                </h3>
                <p className="max-w-[200px] mb-6 text-sm text-slate">
                  Accessori premium per il tuo outfit sportivo
                </p>
                <Link
                  href="/products/apple-watch-ultra"
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white transition-all duration-200 rounded-full bg-orange hover:bg-orange-dark"
                >
                  Acquista ora
                </Link>
              </div>
              <div className="relative w-32 h-32 lg:w-40 lg:h-40">
                <Image
                  src="/images/promo/promo-03.png"
                  alt="Smart watch"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
