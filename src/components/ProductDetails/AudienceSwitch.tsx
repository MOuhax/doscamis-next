"use client";
import { Link, useCopy, usePrice } from "@/i18n/client";

export type Counterpart = { slug: string; title: string; price: number };

type Props = {
  current: Counterpart & { isKids: boolean };
  other: Counterpart;
};

const isFullKit = (title: string) => /completin|\bkit\b/i.test(title);

// Adult and kids versions are separate products, so each side is a real page: switching
// brings the right photos, price, sizes and size guide, and both stay indexable.
export default function AudienceSwitch({ current, other }: Props) {
  const copy = useCopy();
  const formatPrice = usePrice();
  const options = [
    { ...(current.isKids ? other : current), kids: false, selected: !current.isKids },
    { ...(current.isKids ? current : other), kids: true, selected: current.isKids },
  ];

  return (
    <nav aria-label={copy.chooseAdultOrKids} className="mt-6">
      <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#000]">{copy.whoIsItFor}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {options.map((option) => {
          const content = (
            <>
              <span className="block text-[14px] font-bold">{option.kids ? copy.kids : copy.adult}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-[#475467]">
                {option.kids && isFullKit(option.title) ? copy.shirtAndShorts : copy.shirtOnly}
              </span>
              <span className="block text-[12px] font-medium leading-snug">{formatPrice(option.price)}</span>
            </>
          );
          return option.selected ? (
            <span
              key={option.slug}
              aria-current="page"
              className="rounded border border-black bg-white px-3 py-2.5 text-[#000] ring-1 ring-black"
            >
              {content}
            </span>
          ) : (
            <Link
              key={option.slug}
              href={`/products/${option.slug}`}
              replace
              scroll={false}
              className="rounded border border-[#d0d5dd] bg-white px-3 py-2.5 text-[#000] transition hover:border-[#000] focus:outline-none focus-visible:ring-2 focus-visible:ring-electric"
            >
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
