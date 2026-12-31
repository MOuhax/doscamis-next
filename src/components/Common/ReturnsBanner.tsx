import Image from "next/image";
import type { Copy } from "@/i18n/messages";

type Props = { copy: Pick<Copy, "label14DayReturns" | "standardShirts"> };

/** Reassurance only: deliberately not a link, so it never pulls shoppers away. */
export default function ReturnsBanner({ copy }: Props) {
  // Set the period ("14 días", "14-day") large and the rest of the phrase small.
  const parts = copy.label14DayReturns.split(/(14[\s-]\p{L}+)/u).map(part => part.trim()).filter(Boolean);

  return (
    <section className="@container relative overflow-hidden rounded-xl bg-[#07172f] font-body text-white">
      <Image src="/instagram/footer1.webp" alt="" fill sizes="(max-width: 768px) 100vw, 640px"
        className="object-cover object-[center_60%]" />
      <div className="absolute inset-0 bg-linear-to-r from-[#07172f] via-[#07172f]/80 to-transparent" />
      <div className="relative flex min-h-60 w-4/5 flex-col justify-center px-[5cqw] py-8 sm:min-h-72">
        <h2 className="text-[6cqw] font-extrabold leading-none tracking-[-0.03em]">
          {parts.map(part => /^14/.test(part) ? (
            <span key={part} className="my-[0.08em] block w-fit -skew-x-[8deg] whitespace-nowrap text-[15cqw] font-black leading-[0.95] tracking-[-0.06em] text-[#83e2ff]">
              {part}
            </span>
          ) : <span key={part} className="block">{part}</span>)}
        </h2>
        <p className="mt-[1.5cqw] text-[max(13px,3cqw)] font-semibold leading-snug text-balance">{copy.standardShirts}</p>
      </div>
    </section>
  );
}
