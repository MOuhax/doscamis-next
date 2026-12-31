import Image from "next/image";
import { messages, type Locale } from "@/i18n/messages";

/**
 * Reassurance only: deliberately not a link, so it never pulls shoppers away.
 * Phones: headline beside the player, details on solid colour below the photo.
 * Tablet and up: everything sits on the photo. cqw keeps the proportions fixed.
 */
export default function GuaranteeBanner({ locale }: { locale: Locale }) {
  const copy = messages[locale];

  return (
    <section className="@container relative mx-auto max-w-[1536px] overflow-hidden bg-[#05070f] font-body text-white">
      <div className="absolute inset-x-0 top-0 h-[72.4cqw] md:h-full">
        <Image src="/images/doscamis/returns-banner.webp" alt="" fill sizes="(max-width: 1536px) 100vw, 1536px"
          className="object-cover object-[right_12%]" />
        <div className="absolute inset-y-0 left-0 w-3/5 bg-linear-to-r from-[#05070f]/85 via-[#05070f]/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-[#05070f] to-transparent md:hidden" />
      </div>
      <div className="relative md:flex md:min-h-[46cqw] md:w-[58%] md:flex-col md:justify-center md:py-[3cqw] md:pl-[5cqw]">
        <div className="flex min-h-[74cqw] w-[54%] flex-col justify-center pl-[5cqw] md:min-h-0 md:w-auto md:pl-0">
          <h2 className="text-balance text-[5.5cqw] font-black uppercase leading-[1.08] tracking-[-0.02em] md:text-[4.7cqw]">
            {copy.guaranteeTitle}
          </h2>
          <p className="mt-[2.5cqw] text-[5cqw] leading-[1.15] tracking-[-0.02em] md:mt-[1.4cqw] md:text-[3.7cqw]">
            <span className="block font-light">{copy.guaranteeQuestion}</span>
            <strong className="block text-balance font-extrabold">{copy.guaranteeAnswer}</strong>
          </p>
        </div>
        <p className="mx-[5cqw] mb-[7cqw] border-l-[3px] border-white pl-3.5 text-[15px] leading-relaxed text-white/90 md:mx-0 md:mb-0 md:mt-[2.6cqw] md:max-w-[40cqw] md:pl-[1.2cqw] md:text-[max(14px,1.55cqw)] md:leading-normal">
          {copy.guaranteeDetail}
        </p>
      </div>
    </section>
  );
}
