import { productCard } from "@/lib/productCard";
import ProductItem from "@/components/Common/ProductItem";
import { getNewArrivalsProduct } from "@/get-api-data/product";
import Link from "next/link";

const NewArrival = async () => {
  const newProducts = await getNewArrivalsProduct();

  return (
    <section className="relative py-16 overflow-hidden bg-mist">
      {/* Diagonal accent */}
      <div
        className="absolute top-0 right-0 w-1/3 h-40 bg-gradient-to-b from-white to-transparent -skew-x-12 origin-top-right"
        aria-hidden="true"
      />

      <div className="relative w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
        {/* Section header */}
        <div className="flex flex-col gap-4 mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-block px-3 py-1 mb-3 text-xs font-semibold tracking-wider uppercase rounded-full text-coral bg-coral/10">
              Novità
            </span>
            <h2 className="text-2xl font-bold tracking-tight font-display text-ink xl:text-3xl">
              Nuovi Arrivi
            </h2>
            <p className="mt-2 text-slate">Nuovi stili appena arrivati</p>
          </div>

          <Link
            href="/shop-with-sidebar"
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold transition-all duration-200 border rounded-full text-ink border-ink/20 hover:bg-ink hover:text-white hover:border-transparent group"
          >
            Vedi tutti
            <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {newProducts.map((item, key) => (
            <ProductItem item={productCard(item)} key={key} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default NewArrival;
