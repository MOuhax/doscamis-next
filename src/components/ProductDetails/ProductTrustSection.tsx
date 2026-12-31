"use client";

import ReturnsBanner from "../Common/ReturnsBanner";
import { useCopy } from "@/i18n/client";

export default function ProductTrustSection() {
  const copy = useCopy();
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-8 sm:px-8 md:grid-cols-2 lg:gap-12 lg:py-12 xl:px-0">
      <ReturnsBanner copy={copy} />
      <div>
        <h2 className="text-xl font-bold">{copy.guarantee}</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate">{copy.deliverySupport}</p>
      </div>
    </section>
  );
}
