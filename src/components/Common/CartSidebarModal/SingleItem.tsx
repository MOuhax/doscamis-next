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

  // Build size/color label
  const variantLabel = [item.color, formattedSize].filter(Boolean).join(" / ");

  // Build customization label (name/number)
  const customization = item.attribute;
  const hasCustomization = customization?.name || customization?.number;

  return (
    <div className="flex gap-4 py-5 first:pt-0 last:pb-0">
      {/* Product Image */}
      <button
        onClick={handleProductClick}
        className="relative flex-shrink-0 w-20 h-24 overflow-hidden bg-gray-1 rounded-lg"
      >
        <Image
          src={item.image}
          alt={item.name}
          fill
          className="object-contain p-2"
        />
      </button>

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        {/* Title and Remove */}
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-base font-semibold leading-tight text-ink line-clamp-2">
            <button
              onClick={handleProductClick}
              className="text-left transition-colors hover:text-electric"
            >
              {item.name}
              {item.size && <span className="text-slate"> - {item.size}</span>}
            </button>
          </h3>

          {/* Remove button */}
          <button
            onClick={handleRemoveFromCart}
            aria-label="Rimuovi articolo"
            className="flex-shrink-0 p-1 text-slate transition-colors hover:text-coral"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Variant info */}
        {variantLabel && (
          <p className="mb-1 text-sm text-slate">{variantLabel}</p>
        )}

        {/* Customization info (name/number) */}
        {hasCustomization && (
          <div className="mb-0 text-sm text-slate">
            {customization?.name && (
              <span className="mr-3">
                <span className="font-medium text-ink">Nome:</span> {customization.name}
              </span>
            )}
            {customization?.number && (
              <span>
                <span className="font-medium text-ink">Numero:</span> {customization.number}
              </span>
            )}
          </div>
        )}

        {item.patches?.length > 0 && (
          <p className="mb-3 text-xs leading-5 text-slate">
            <span className="font-medium text-ink">Patch:</span>{" "}
            {item.patches.map((patch: { label: string }) => patch.label).join(", ")}
          </p>
        )}

        {/* Quantity and Price */}
        <div className="flex items-center gap-3">
          {/* Quantity Controls */}
          <div className="inline-flex items-center border border-gray-3 rounded-full overflow-hidden">
            <button
              onClick={handleDecrement}
              disabled={item.quantity <= 1}
              className="flex items-center justify-center w-8 h-8 text-slate transition-colors hover:bg-gray-1 hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Riduci quantità"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
              </svg>
            </button>

            <span className="w-8 text-sm font-medium text-center text-ink">
              {item.quantity}
            </span>

            <button
              onClick={handleIncrement}
              disabled={item.quantity >= item.availableQuantity}
              className="flex items-center justify-center w-8 h-8 text-slate transition-colors hover:bg-gray-1 hover:text-ink disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Aumenta quantità"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          {/* Price */}
          <span className="text-sm text-ink">
            <span className="text-slate">×</span>{" "}
            <span className="font-semibold">{formatPrice(item.price)}</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default SingleItem;
