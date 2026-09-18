import Link from "next/link";
import BestSellerSectionTitle from "./BestSellerSectionTitle";
import SingleItem from "./SingleItem";
import { getBestSellingProducts } from "@/get-api-data/product";

const BestSeller = async () => {
  const bestSellProducts = await getBestSellingProducts();

  return (
    <section className="relative py-16 overflow-hidden bg-white">
      {/* Diagonal accent */}
      <div
        className="absolute bottom-0 left-0 w-1/4 h-48 bg-gradient-to-t from-mist to-transparent -skew-x-12 origin-bottom-left"
        aria-hidden="true"
      />

      <div className="relative w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
        {/* Section header */}
        <div className="flex flex-col gap-4 mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-block px-3 py-1 mb-3 text-xs font-semibold tracking-wider uppercase rounded-full text-ink bg-ink/10">
              I Più Venduti
            </span>
            <h2 className="text-2xl font-bold tracking-tight font-display text-ink xl:text-3xl">
              I Più Venduti
            </h2>
            <p className="mt-2 text-slate">I preferiti dei nostri clienti</p>
          </div>

          <Link
            href="/shop-without-sidebar"
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold transition-all duration-200 border rounded-full text-ink border-ink/20 hover:bg-ink hover:text-white hover:border-transparent group"
          >
            Vedi tutti
            <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bestSellProducts.length > 0 &&
            bestSellProducts.map((item, key) => (
              <SingleItem item={item} key={key} />
            ))}
        </div>
      </div>
    </section>
  );
};

export default BestSeller;
