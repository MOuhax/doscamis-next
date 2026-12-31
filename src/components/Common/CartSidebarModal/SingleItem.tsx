import { usePrice, useCopy, useCatalogue } from "@/i18n/client";
import { useLocale } from "use-intl";
import { localPath, type Locale } from "@/i18n/routes";
import Image from "next/image";
import { useCart } from "@/hooks/useCart";
import { useRouter } from "next/navigation";

const SingleItem = ({ item }: any) => {
  const copy = useCopy();
  const formatPrice = usePrice();
  const catalogue = useCatalogue();
  const { removeItem, incrementItem, decrementItem, handleCartClick } = useCart();
  const locale = useLocale() as Locale;
  const router = useRouter();

  const handleRemoveFromCart = () => {
    removeItem(item.id);
  };

  const handleIncrement = () => {
    if (item.quantity < item.availableQuantity) {
      incrementItem(item.id);
    }
  };

  const handleDecrement = () => {
    if (item.quantity > 1) {
      decrementItem(item.id);
    }
  };

  const handleProductClick = () => {
    router.push(localPath(`/products/${item.slug}`, locale));
    setTimeout(() => {
      handleCartClick();
    }, 500);
  };

  // Kids sizes mapping for display
  const KIDS_SIZE_LABELS: Record<string, string> = {
    "16": copy.label1634YEARS,
    "18": copy.label1845YEARS,
    "20": copy.label2056YEARS,
    "22": copy.label2267YEARS,
    "24": copy.label2478YEARS,
    "26": copy.label2689YEARS,
    "28": copy.label281013YEARS,
  };

  // Format size display (show kids label if applicable)
  const formattedSize = item.size && KIDS_SIZE_LABELS[item.size] ? KIDS_SIZE_LABELS[item.size] : item.size;

  // Secondary line: color plus personalisation, e.g. "DDD / 12"
  const customization = item.attribute;
  const metaLabel = [item.color && catalogue(item.color), customization?.name, customization?.number]
    .filter(Boolean)
    .join(" / ");

  return (
    <div className="flex gap-3 py-4 first:pt-0 last:pb-0">
      {/* Product Image */}
      <button
        onClick={handleProductClick}
        className="relative flex-shrink-0 w-16 h-16 overflow-hidden bg-gray-1 rounded-md"
      >
        <Image
          src={item.image}
          alt={catalogue(item.name || item.title || "")}
          fill
          sizes="64px"
          className="object-contain p-1"
        />
      </button>

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        {/* Title and Remove */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold leading-snug text-ink line-clamp-2">
            <button
              onClick={handleProductClick}
              className="text-left transition-colors hover:text-electric"
            >
              {catalogue(item.name || item.title || "")}
              {formattedSize && <span className="text-slate"> - {catalogue(formattedSize)}</span>}
            </button>
          </h3>

          {/* Remove button */}
          <button
            onClick={handleRemoveFromCart}
            aria-label={copy.removeItem}
            className="flex-shrink-0 -mt-0.5 p-1 text-slate transition-colors hover:text-coral"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {metaLabel && (
          <p className="mt-0.5 text-xs text-slate truncate">{metaLabel}</p>
        )}

        {item.patches?.length > 0 && (
          <p className="mt-0.5 text-xs text-slate line-clamp-1">
            {locale === "es" ? "Parches" : "Patch"}: {item.patches.map((patch: { label: string }) => catalogue(patch.label)).join(", ")}
          </p>
        )}

        {/* Quantity, unit price and line total */}
        <div className="flex items-center gap-2 mt-2">
          <div className="inline-flex items-center h-6 border border-gray-3 rounded-full divide-x divide-gray-3 overflow-hidden">
            <button
              onClick={handleDecrement}
              disabled={item.quantity <= 1}
              className="flex items-center justify-center w-6 h-full text-slate transition-colors hover:bg-gray-1 hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label={copy.decreaseQuantity}
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
              </svg>
            </button>

            <span className="w-6 text-xs font-medium text-center text-ink">
              {item.quantity}
            </span>

            <button
              onClick={handleIncrement}
              disabled={item.quantity >= item.availableQuantity}
              className="flex items-center justify-center w-6 h-full text-slate transition-colors hover:bg-gray-1 hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label={copy.increaseQuantity}
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          <span className="text-xs text-slate">× {formatPrice(item.price)}</span>

          <span className="ml-auto text-sm font-semibold text-ink">
            {formatPrice(item.price * item.quantity)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default SingleItem;
