"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "@/lib/axios";
import { useAuth } from "./AuthProvider";

interface WishlistContextValue {
  ids: string[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string, productName?: string) => Promise<boolean>;
  removeFromWishlist: (productId: string) => Promise<boolean>;
  pendingIds: string[];
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user, isPending } = useAuth();
  const [ids, setIds] = useState<string[]>([]);
  const [pendingIds, setPendingIds] = useState<string[]>([]);

  const serverKey = (user?.wishlist ?? []).join(",");
  const userId = user?.id ?? "";

  // Sync with the authenticated user's embedded wishlist whenever identity / server wishlist changes.
  useEffect(() => {
    if (isPending) return;
    if (!userId) {
      setIds([]);
      return;
    }
    setIds(serverKey ? serverKey.split(",") : []);
  }, [serverKey, userId, isPending]);

  const addPending = useCallback((id: string) => setPendingIds((prev) => (prev.includes(id) ? prev : [...prev, id])), []);
  const removePending = useCallback((id: string) => setPendingIds((prev) => prev.filter((p) => p !== id)), []);

  const toggleWishlist = useCallback(
    async (productId: string, productName?: string): Promise<boolean> => {
      if (!user) {
        toast.error("Sign in to save assets to your wishlist.");
        return false;
      }
      if (pendingIds.includes(productId)) return false;

      const currentlySaved = ids.includes(productId);
      addPending(productId);
      // Optimistic update
      setIds((prev) => (currentlySaved ? prev.filter((id) => id !== productId) : [...prev, productId]));

      try {
        const response = currentlySaved
          ? await api.delete<{ data: { wishlist: string[] } }>(`/users/wishlist/${productId}`)
          : await api.post<{ data: { wishlist: string[] } }>(`/users/wishlist/${productId}`);
        const next = response.data?.data?.wishlist;
        if (Array.isArray(next)) setIds(next);
        toast.success(
          currentlySaved
            ? `Removed${productName ? ` “${productName}”` : ""} from your wishlist.`
            : `Saved${productName ? ` “${productName}”` : ""} to your wishlist.`
        );
        return true;
      } catch (error) {
        // Roll back optimistic update
        setIds((prev) => (currentlySaved ? [...prev.filter((id) => id !== productId), productId] : prev.filter((id) => id !== productId)));
        toast.error(getErrorMessage(error));
        return false;
      } finally {
        removePending(productId);
      }
    },
    [user, ids, pendingIds, addPending, removePending]
  );

  const removeFromWishlist = useCallback(
    async (productId: string): Promise<boolean> => {
      if (!ids.includes(productId)) return true;
      return toggleWishlist(productId);
    },
    [ids, toggleWishlist]
  );

  const value = useMemo<WishlistContextValue>(
    () => ({
      ids,
      pendingIds,
      isWishlisted: (productId: string) => ids.includes(productId),
      toggleWishlist,
      removeFromWishlist,
    }),
    [ids, pendingIds, toggleWishlist, removeFromWishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
