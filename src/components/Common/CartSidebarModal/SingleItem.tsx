import Image from "next/image";
import { useCart } from "@/hooks/useCart";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/utils/formatePrice";

const SingleItem = ({ item }: any) => {
  const { removeItem, incrementItem, decrementItem, handleCartClick } = useCart();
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
    router.push(`/products/${item.slug}`);
    setTimeout(() => {
      handleCartClick();
    }, 500);
  };

  // Kids sizes mapping for display
  const KIDS_SIZE_LABELS: Record<string, string> = {
    "16": "16 (3/4 ANNI)",
    "18": "18 (4/5 ANNI)",
    "20": "20 (5/6 ANNI)",
    "22": "22 (6/7 ANNI)",
    "24": "24 (7/8 ANNI)",
    "26": "26 (8/9 ANNI)",
    "28": "28 (10/13 ANNI)",
  };

  // Format size display (show kids label if applicable)
  const formattedSize = item.size && KIDS_SIZE_LABELS[item.size] ? KIDS_SIZE_LABELS[item.size] : item.size;

  // Secondary line: color plus personalisation, e.g. "DDD / 12"
  const customization = item.attribute;
  const metaLabel = [item.color, customization?.name, customization?.number]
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
          alt={item.name}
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
              {item.name}
              {formattedSize && <span className="text-slate"> - {formattedSize}</span>}
            </button>
          </h3>

          {/* Remove button */}
          <button
            onClick={handleRemoveFromCart}
            aria-label="Rimuovi articolo"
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
            Patch: {item.patches.map((patch: { label: string }) => patch.label).join(", ")}
          </p>
        )}

        {/* Quantity, unit price and line total */}
        <div className="flex items-center gap-2 mt-2">
          <div className="inline-flex items-center h-6 border border-gray-3 rounded-full divide-x divide-gray-3 overflow-hidden">
            <button
              onClick={handleDecrement}
              disabled={item.quantity <= 1}
              className="flex items-center justify-center w-6 h-full text-slate transition-colors hover:bg-gray-1 hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Riduci quantità"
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
              aria-label="Aumenta quantità"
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
