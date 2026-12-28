import ShopContent from "@/components/Shop/ShopContent";
import { messages, type Locale } from "@/i18n/messages";
import { shopCards } from "@/lib/productCard";

type Props = {
  products: Parameters<typeof shopCards>[0];
  locale: Locale;
};

export default function CategoryContent({ products, locale }: Props) {
  if (products.length) return <ShopContent initialProducts={shopCards(products)} />;
  const copy = messages[locale];
  return (
    <div className="rounded-2xl border border-dashed border-gray-4 bg-gray-1 px-6 py-20 text-center">
      <h2 className="text-xl font-semibold text-ink">{copy.noProductsInThisCollection}</h2>
      <p className="mt-2 text-sm text-slate">{copy.newShirtsComingSoon}</p>
    </div>
  );
}
