import Image from "next/image";
import { Link } from "@/i18n/client";
import { messages, type Locale } from "@/i18n/messages";
import { BLACK_FRIDAY_TIERS } from "@/lib/blackFriday";

const [mainOffer, ...moreOffers] = BLACK_FRIDAY_TIERS;

/** Winter sale poster. All sizes use cqw so it scales as one piece, like artwork. */
export default function WinterPoster({ locale }: { locale: Locale }) {
  const copy = messages[locale];

  return (
    <Link
      href="/shop"
      className="group @container mx-auto block w-full max-w-[30rem] overflow-hidden rounded-xl bg-[#83e2ff] font-body text-[#07172f] focus-visible:outline-offset-4"
    >
      <div className="relative">
        <p className="px-[5cqw] pt-[5cqw] text-[5.6cqw] font-extrabold leading-none tracking-[-0.03em]">
          {copy.christmas} {copy.special}
        </p>
        <p className="mt-[1cqw] -skew-x-[8deg] whitespace-nowrap text-center text-[50cqw] font-black leading-[0.86] tracking-[-0.07em]">
          {mainOffer.take}<span className="text-[0.8em]">×</span>{mainOffer.pay}
        </p>
        <div className="relative z-10 -mt-[17cqw]">
          <Image
            src="/images/doscamis/winter-shirts.webp"
            alt=""
            width={1300}
            height={800}
            sizes="(max-width: 512px) 100vw, 480px"
            className="h-auto w-full"
          />
          <p className="absolute right-[3cqw] top-[-9cqw] grid h-[21cqw] w-[21cqw] rotate-[9deg] place-content-center rounded-full bg-[#ffe04a] text-center text-[3.7cqw] font-extrabold leading-[1.05]">
            <span className="block text-[8.5cqw] font-black leading-[0.9]">{mainOffer.take - mainOffer.pay}</span>
            <span className="mx-auto block w-min">{copy.freeShirt}</span>
          </p>
        </div>
      </div>

      <div className="-mt-[13cqw] bg-[#07172f] px-[5cqw] pb-[5cqw] pt-[13cqw] text-white">
        <div className="grid grid-cols-2 gap-[5cqw]">
          {moreOffers.map(({ take, pay }) => (
            <p key={take}>
              <span className="block w-fit -skew-x-[8deg] text-[15cqw] font-black leading-none tracking-[-0.06em]">
                {take}<span className="text-[0.8em]">×</span>{pay}
              </span>
              <span className="mt-[1.2cqw] block text-[max(12px,3.6cqw)] font-semibold leading-tight">
                {take - pay} {copy.freeShirts}
              </span>
            </p>
          ))}
        </div>
        <div className="mt-[4cqw] flex items-center gap-[4cqw] border-t border-white/20 pt-[3.5cqw]">
          <Image src="/images/doscamis/keyrings.webp" alt="" width={146} height={164} className="h-auto w-[14cqw] shrink-0" />
          <p className="text-[max(14px,4.2cqw)] font-bold leading-snug">
            {copy.freeKeyringFeaturingYourTeam}
            <span className="block text-[max(12px,3.3cqw)] font-medium text-white/75">
              {copy.mixTeams} · {copy.freeShipping}
            </span>
          </p>
        </div>
        <span className="mt-[4.5cqw] block rounded-lg bg-[#83e2ff] py-[3.4cqw] text-center text-[max(15px,4.2cqw)] font-extrabold text-[#07172f] transition-colors group-hover:bg-white">
          {copy.chooseShirts} →
        </span>
      </div>
    </Link>
  );
}
