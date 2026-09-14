import NewsletterForm from "./NewsletterForm";

const Newsletter = () => {
  return (
    <section className="relative py-16 overflow-hidden bg-white">
      <div className="px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
        <div className="relative overflow-hidden rounded-3xl bg-ink">
          {/* Diagonal accent pattern */}
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `repeating-linear-gradient(
                -45deg,
                transparent,
                transparent 30px,
                rgba(255,255,255,0.05) 30px,
                rgba(255,255,255,0.05) 60px
              )`
            }}
            aria-hidden="true"
          />

          {/* Coral glow accent */}
          <div
            className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-coral/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-center gap-8 px-6 py-12 text-center lg:flex-row lg:text-left lg:justify-between lg:px-12 lg:py-16">
            <div className="max-w-lg">
              <span className="inline-block px-4 py-1.5 mb-4 text-xs font-semibold tracking-wider uppercase rounded-full bg-coral/20 text-coral">
                Stay Updated
              </span>

              <h2 className="mb-3 text-2xl font-bold tracking-tight text-white font-display lg:text-3xl">
                Don't Miss Out on Latest Trends & Offers
              </h2>

              <p className="text-white/70">
                Subscribe to get exclusive deals, new arrivals, and insider-only discounts
              </p>
            </div>

            <div className="w-full max-w-md">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
