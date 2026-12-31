import Image from "next/image";
import packaging from "../../../../public/home/2tskits-packaging.png";
import { Link } from "@/i18n/client";
import { BLACK_FRIDAY_TIERS } from "@/lib/blackFriday";
import { messages } from "@/i18n/messages";

export default function BundleBanner({ locale }: { locale: "es" | "en" }) {
  const es = locale === "es";
  const copy = messages[locale];
  return (
    <section
      aria-labelledby="bundle-title"
      className="overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#1b5087,#0f274b_48%,#08162b_85%)] text-white"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-5 px-5 py-9 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1fr_1.15fr_1fr] lg:py-12">
        <div className="text-center sm:text-left">
          <h2
            id="bundle-title"
            className="text-[clamp(2.75rem,5vw,4.25rem)] font-black uppercase italic leading-[0.95] tracking-[-0.055em]"
          >
            {es ? "Compra más," : "Buy more,"}
            <br />
            <span className="text-[#73d5fc]">{es ? "paga menos." : "pay less."}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-[310px] text-base leading-relaxed sm:mx-0">
            {es
              ? "Combina equipos, temporadas y tallas. El descuento se aplica automáticamente en la cesta."
              : "Mix teams, seasons and sizes. Your discount applies automatically in the cart."}
          </p>
          <Link
            href="/shop"
            className="mt-4 inline-flex items-center gap-3 border-b-2 border-[#73d5fc] py-2 font-bold hover:text-[#73d5fc]"
          >
            {copy.chooseShirts} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="relative mx-auto aspect-[1.35] w-full max-w-[290px] lg:max-w-[410px]">
          <Image
            src={packaging}
            alt=""
            sizes="(min-width: 1024px) 220px, 160px"
            className="absolute left-[2%] top-[3%] w-[51%] -rotate-6 drop-shadow-xl"
          />
          <Image
            src={packaging}
            alt={es ? "Embalaje de las camisetas" : "Shirt packaging"}
            sizes="(min-width: 1024px) 240px, 170px"
            className="absolute right-[2%] top-0 w-[56%] rotate-[17deg] drop-shadow-2xl"
          />
        </div>
        <ul className="grid w-full max-w-[420px] justify-self-center gap-3 sm:col-span-2 lg:col-span-1">
          {BLACK_FRIDAY_TIERS.map(({ take, pay }) => (
            <li
              key={take}
              className="flex items-center rounded-lg bg-linear-to-r from-[#73d5fc] to-[#b4ecff] text-[#08162b] even:bg-none even:bg-white [mask:radial-gradient(circle_at_20%_0,transparent_6px,black_7px)_top/100%_51%_no-repeat,radial-gradient(circle_at_20%_100%,transparent_6px,black_7px)_bottom/100%_51%_no-repeat]"
            >
              <span
                aria-hidden="true"
                className="w-1/5 shrink-0 self-stretch content-center border-r-2 border-dashed border-[#08162b]/30 text-center text-4xl font-black italic"
              >
                {take}
              </span>
              <div className="flex-1 px-4 py-3">
                <p className="text-base font-extrabold sm:text-lg">
                  {es ? `Llévate ${take} y paga ${pay}` : `Get ${take}, pay for ${pay}`}
                </p>
                <p className="text-sm">
                  {take - pay} {take - pay === 1 ? copy.freeShirt : copy.freeShirts}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="mr-4 h-11 w-4 bg-[repeating-linear-gradient(#08162b_0_1px,transparent_1px_3px,#08162b_3px_6px,transparent_6px_8px)]"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
