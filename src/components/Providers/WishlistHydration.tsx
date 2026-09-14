"use client";

import { setWishlistItems } from "@/redux/features/wishlist-slice";
import type { WishlistItem } from "@/types/wishlistItem";
import { useEffect } from "react";
import { useDispatch } from "react-redux";

const WISHLIST_STORAGE_KEY = "wishlistItems";

export default function WishlistHydration() {
  const dispatch = useDispatch();

  useEffect(() => {
    try {
      const storedItems = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (!storedItems) return;

      const parsedItems = JSON.parse(storedItems) as WishlistItem[];
      if (Array.isArray(parsedItems)) {
        dispatch(setWishlistItems(parsedItems));
      }
    } catch {
      localStorage.removeItem(WISHLIST_STORAGE_KEY);
    }
  }, [dispatch]);

  return null;
}
