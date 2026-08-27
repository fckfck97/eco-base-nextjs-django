"use client";

/**
 * Lista de deseos. Sustituye al par `wishlist` del antiguo
 * store de Redux. Solo existe para usuarios autenticados: sin
 * sesión, las operaciones no hacen nada (igual que en el código original).
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as wishlistApi from "@/lib/api/wishlist";
import { hasAccessToken } from "@/lib/storage";
import type { WishlistItem } from "@/lib/types";
import { useAuth } from "./AuthContext";

interface WishlistValue {
  items: WishlistItem[];
  totalItems: number;
  addItem: (productId: string) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clear: () => void;
  refresh: () => Promise<void>;
}

const WishlistContext = createContext<WishlistValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [totalItems, setTotalItems] = useState(0);

  const refresh = useCallback(async () => {
    if (!hasAccessToken()) return;

    try {
      const [list, count] = await Promise.all([
        wishlistApi.getWishlistItems(),
        wishlistApi.getWishlistItemTotal(),
      ]);

      setItems(list);
      setTotalItems(count);
    } catch {
      // Si el backend falla dejamos la lista como estaba.
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh, isAuthenticated]);

  const addItem = useCallback(
    async (productId: string) => {
      if (!hasAccessToken()) return;
      const list = await wishlistApi.addWishlistItem(productId);
      setItems(list);
      setTotalItems(list.length);
    },
    []
  );

  const removeItem = useCallback(
    async (productId: string) => {
      if (!hasAccessToken()) return;
      const list = await wishlistApi.removeWishlistItem(productId);
      setItems(list);
      setTotalItems(list.length);
    },
    []
  );

  const clear = useCallback(() => {
    setItems([]);
    setTotalItems(0);
  }, []);

  const value = useMemo(
    () => ({ items, totalItems, addItem, removeItem, clear, refresh }),
    [items, totalItems, addItem, removeItem, clear, refresh]
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist debe usarse dentro de <WishlistProvider>");
  return ctx;
}
