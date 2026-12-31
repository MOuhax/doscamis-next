import { messages, type Locale } from "@/i18n/messages";
import { Link } from "@/i18n/client";
import { englishTitle } from "@/i18n/catalogue";
import { getProductSeoTitle } from "@/lib/productSeo";

type Props = {
  products: { id: string; title: string; slug: string; category?: { slug: string } | null }[];
};

// Plain links to every product in the collection. The grid above renders 12 products and
// loads the rest on scroll, which search engines never trigger, so without this list most
// product pages would only be reachable through the sitemap.
export default function ProductLinks({ products, locale = "es" }: Props & { locale?: Locale }) {
  const copy = messages[locale];
  if (products.length <= 12) return null;

  return (
    <details className="group mt-10 border-t border-gray-3 pt-6">
      <summary className="cursor-pointer list-none text-sm font-semibold text-ink">
        {copy.fullProductList}{products.length})
        <span className="ml-2 text-slate transition-transform group-open:inline-block group-open:rotate-180">▾</span>
      </summary>
      <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <li key={product.id} className="truncate">
            <Link href={`/products/${product.slug}`} className="text-slate hover:text-ink hover:underline">
              {locale === "en" ? englishTitle(product.title) : getProductSeoTitle(product.title, product.category?.slug)}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
