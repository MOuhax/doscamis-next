import { Link } from "@/i18n/client";
import { messages, type Locale } from "@/i18n/messages";
import { BLACK_FRIDAY_TIERS as offers } from "@/lib/blackFriday";
import styles from "./OfferBanner.module.css";

export default function OfferBanner({ locale }: { locale: Locale }) {
  const copy = messages[locale];

  return (
    <Link
      href="/shop"
      aria-label={`${copy.offerTiers}. ${copy.mixTeams}. ${copy.chooseShirts}`}
      className={`${styles.banner} group mb-3 flex flex-col overflow-hidden rounded-xl text-white focus-visible:outline-offset-4 md:mb-5 md:flex-row md:items-center md:justify-center`}
    >
      <span className="grid grid-cols-3 px-1 pb-2 pt-2.5 text-center md:w-3/5 md:max-w-2xl md:py-4">
        {offers.map(({ take, pay }) => {
          const free = take - pay;
          return (
            <span key={take} className={styles.offer}>
              <span className="block -skew-x-[9deg] font-body text-[clamp(1.875rem,9vw,2.625rem)] font-black leading-none tracking-[-0.055em]">
                {take}<span className="mx-[0.06em] align-[0.06em] text-[0.78em]">×</span><span className="text-[#83e2ff]">{pay}</span>
              </span>
              <span className="mt-0.5 block text-[11px] font-semibold leading-4 min-[380px]:text-xs sm:text-sm">
                {free} {free === 1 ? copy.freeShirt : copy.freeShirts}
              </span>
            </span>
          );
        })}
      </span>
      <span className="mx-3 flex items-center justify-between gap-2 border-t border-white/20 py-2 text-[11px] min-[380px]:mx-5 min-[380px]:text-xs md:mx-8 md:flex-col md:border-0 md:text-sm">
        <span className="font-medium">{copy.mixTeams}</span>
        <span className="inline-flex items-center gap-1.5 font-bold text-[#83e2ff] md:rounded-full md:bg-[#83e2ff] md:px-5 md:py-2 md:text-[#071a34]">
          {copy.chooseShirts}
          <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5">
            <path d="M1.5 8h12m-5-5 5 5-5 5" />
          </svg>
        </span>
      </span>
    </Link>
  );
}
