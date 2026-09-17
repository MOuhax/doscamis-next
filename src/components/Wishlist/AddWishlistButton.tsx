import { HeartFilledIcon, HeartIcon, HeartSolid } from "@/assets/icons";
import { useAppSelector } from "@/redux/store";
import { Product } from "@/types/product";
import { useEffect, useState } from "react";
import Tooltip from "../Common/Tooltip";

// prop type
type IProps = {
  item: Product;
  handleItemToWishList: () => void;
};

const WishlistButton = ({ item, handleItemToWishList }: IProps) => {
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

  return (
    <Tooltip content="Wishlist" placement="top">
      <button
        onClick={handleItemToWishList}
        aria-label="button for favorite select"
        className="flex h-8 w-8 items-center justify-center text-[#1D2939] transition-colors duration-200 hover:text-[#e11d48]"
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
