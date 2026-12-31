import { getHeroBanners, getHeroSliders } from "@/get-api-data/hero";
import HeroBannerItem from "./HeroBannerItem";
import HeroCarousel from "./HeroCarousel";

const Hero = async () => {
  const data = await getHeroBanners();
  const sliders = await getHeroSliders();

  return (
    <section className="relative overflow-hidden pt-32 pb-16 bg-mist">
      {/* Diagonal slice accent - signature element */}
      <div
        className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-br from-coral/5 to-transparent -skew-x-12 origin-top-right"
        aria-hidden="true"
      />

      <div className="relative w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
        {/* Main hero content */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Primary carousel - takes 8 columns */}
          <div className="xl:col-span-8">
            <div className="relative overflow-hidden bg-white rounded-2xl shadow-sm">
              {/* Diagonal accent line */}
              <div
                className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-coral to-coral/0 transform translate-x-0"
                aria-hidden="true"
              />
              <HeroCarousel sliders={sliders} />
            </div>
          </div>

          {/* Side banners - takes 4 columns */}
          <div className="flex flex-col gap-6 xl:col-span-4 sm:flex-row xl:flex-col">
            {data.slice(0, 2).map((bannerItem, key: number) => (
              <HeroBannerItem key={key} bannerItem={bannerItem} index={key} />
            ))}
          </div>
        </div>

        {/* Trust indicators */}
        <div className="grid grid-cols-2 gap-4 mt-10 md:grid-cols-4">
          <TrustBadge
            icon={<TruckIcon />}
            title="Free Delivery"
            subtitle="On orders over 100 €"
          />
          <TrustBadge
            icon={<ShieldIcon />}
            title="Secure Payment"
            subtitle="100% secure checkout"
          />
          <TrustBadge
            icon={<RefreshIcon />}
            title="Easy Returns"
            subtitle="14 days for non-personalised items"
          />
          <TrustBadge
            icon={<HeadphonesIcon />}
            title="24/7 Support"
            subtitle="Dedicated support"
          />
        </div>
      </div>
    </section>
  );
};

const TrustBadge = ({
  icon,
  title,
  subtitle
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) => (
  <div className="flex items-center gap-3 p-4 bg-white rounded-xl">
    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-ink/5 text-ink">
      {icon}
    </div>
    <div>
      <p className="text-sm font-semibold font-display text-ink">{title}</p>
      <p className="text-xs text-slate">{subtitle}</p>
    </div>
  </div>
);

const TruckIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
  </svg>
);

const ShieldIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
  </svg>
);

const RefreshIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
  </svg>
);

const HeadphonesIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
  </svg>
);

export default Hero;
