"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import toast from "react-hot-toast";
import type { CartItem, Product } from "@/lib/types";

const STORAGE_KEY = "pixelmart.cart.v1";

interface CartContextValue {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (
    product: Pick<Product, "id" | "name" | "price" | "thumbnail" | "category" | "fileType" | "sellerName">,
    options?: { open?: boolean; silent?: boolean }
  ) => boolean;
  removeFromCart: (productId: string, options?: { silent?: boolean }) => void;
  clearCart: (options?: { silent?: boolean }) => void;
  isInCart: (productId: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is CartItem =>
          Boolean(item && typeof item === "object" && typeof (item as CartItem).id === "string")
      )
      .map((item) => ({
        id: String(item.id),
        name: String(item.name ?? "Digital asset"),
        price: Number(item.price ?? 0),
        thumbnail: String(item.thumbnail ?? ""),
        category: String(item.category ?? ""),
        fileType: String(item.fileType ?? ""),
        sellerName: String(item.sellerName ?? ""),
      }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const itemsRef = useRef<CartItem[]>([]);

  useEffect(() => {
    const initial = readCart();
    itemsRef.current = initial;
    setItems(initial);
    setReady(true);
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        const next = readCart();
        itemsRef.current = next;
        setItems(next);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage may be unavailable in private mode */
    }
  }, [items, ready]);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const addToCart = useCallback<CartContextValue["addToCart"]>((product, options) => {
    const exists = itemsRef.current.some((item) => item.id === product.id);
    if (exists) {
      if (!options?.silent) toast("This asset is already in your cart.", { icon: "🛍️" });
      if (options?.open) setDrawerOpen(true);
      return false;
    }
    const nextItem: CartItem = {
      id: product.id,
      name: product.name,
      price: product.price,
      thumbnail: product.thumbnail,
      category: product.category,
      fileType: product.fileType,
      sellerName: product.sellerName,
    };
    itemsRef.current = [...itemsRef.current, nextItem];
    setItems(itemsRef.current);
    if (!options?.silent) toast.success(`Added “${product.name}” to your cart.`);
    if (options?.open) setDrawerOpen(true);
    return true;
  }, []);

  const removeFromCart = useCallback<CartContextValue["removeFromCart"]>((productId, options) => {
    const item = itemsRef.current.find((i) => i.id === productId);
    itemsRef.current = itemsRef.current.filter((i) => i.id !== productId);
    setItems(itemsRef.current);
    if (!options?.silent) {
      toast.success(item ? `Removed “${item.name}” from your cart.` : "Removed from cart.");
    }
  }, []);

  const clearCart = useCallback<CartContextValue["clearCart"]>((options) => {
    itemsRef.current = [];
    setItems([]);
    if (!options?.silent) toast.success("Cart cleared.");
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.length;
    const subtotal = Math.round(items.reduce((sum, item) => sum + item.price, 0) * 100) / 100;
    return {
      items,
      ready,
      count,
      subtotal,
      drawerOpen,
      openDrawer,
      closeDrawer,
      addToCart,
      removeFromCart,
      clearCart,
      isInCart: (productId: string) => items.some((item) => item.id === productId),
    };
  }, [items, ready, drawerOpen, openDrawer, closeDrawer, addToCart, removeFromCart, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
