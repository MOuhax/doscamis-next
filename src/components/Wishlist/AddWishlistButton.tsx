import { useCopy } from "@/i18n/client";
import toast from "react-hot-toast";
import { HeartIcon, HeartSolid } from "@/assets/icons";
import { useAppSelector } from "@/redux/store";
import { useEffect, useState } from "react";
import Tooltip from "../Common/Tooltip";

// prop type
type IProps = {
  item: { id: string };
  handleItemToWishList: () => void;
};

const WishlistButton = ({ item, handleItemToWishList }: IProps) => {
  const copy = useCopy();
  const wishlistItems = useAppSelector((state) => state.wishlistReducer.items);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return null; // Avoid hydration issues by not rendering mismatched content
  }

  const isAlreadyWishListed = wishlistItems.some(
    (wishlistItem) => wishlistItem.id === item.id
  );

  const label = isAlreadyWishListed ? copy.removeFromWishlist : copy.addToWishlist;
  return (
    <Tooltip content={copy.wishlist} placement="top">
      <button
        type="button"
        onClick={() => {
          handleItemToWishList();
          toast.success(isAlreadyWishListed ? copy.removedFromWishlist : copy.addedToWishlist);
        }}
        aria-label={label}
        className="flex h-11 w-11 items-center justify-center text-[#000] transition-colors duration-200 hover:text-[#dc2626]"
      >
        {isAlreadyWishListed ? (
          <HeartSolid />
        ) : (
          <HeartIcon width={18} height={18} />
        )}
      </button>
    </Tooltip>
  );
};

export default WishlistButton;
