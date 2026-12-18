import { Link, useCopy } from "@/i18n/client";
import { useCart } from "@/hooks/useCart";

const EmptyCart = () => {
  const copy = useCopy();
  const { handleCartClick } = useCart();

  return (
    <div className="flex flex-col items-center justify-center h-full py-12 text-center">
      {/* Empty cart illustration */}
      <div className="w-24 h-24 mb-6 rounded-full bg-gray-1 flex items-center justify-center">
        <svg className="w-12 h-12 text-slate" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
        </svg>
      </div>

      <h3 className="mb-2 text-lg font-semibold font-display text-ink">
        {copy.yourCartIsEmpty}
      </h3>

      <p className="mb-8 text-sm text-slate">
        {copy.youHavenTAddedAnythingYet}
      </p>

      <Link
        onClick={() => handleCartClick()}
        href="/shop"
        className="inline-flex items-center gap-2 px-8 py-3 text-sm font-semibold text-white transition-all duration-200 rounded-full bg-coral hover:bg-coral-dark"
      >
        {copy.startShopping}
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
        </svg>
      </Link>
    </div>
  );
};

export default EmptyCart;
