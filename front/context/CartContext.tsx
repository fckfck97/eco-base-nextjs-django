"use client";

/**
 * Carrito de compras. Sustituye al par `cart` del antiguo store de Redux.
 *
 * Mantiene la doble vía del código original: si hay sesión, el carrito vive en
 * el backend; si no, en localStorage (ver `lib/storage.ts`), para que un
 * invitado no pierda la compra al cerrar la pestaña.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as cartApi from "@/lib/api/cart";
import {
  clearGuestCart,
  hasAccessToken,
  readGuestCart,
  writeGuestCart,
} from "@/lib/storage";
import type { CartItem, Product } from "@/lib/types";
import { useAuth } from "./AuthContext";

interface CartValue {
  items: CartItem[];
  /** Importe total del carrito. */
  amount: number;
  /** Suma de los precios "antes de descuento". */
  compareAmount: number;
  totalItems: number;
  addItem: (product: Product) => Promise<void>;
  updateItem: (item: CartItem, count: number) => Promise<void>;
  removeItem: (item: CartItem) => Promise<void>;
  emptyCart: () => Promise<void>;
  /** Vuelca el carrito de invitado en la cuenta tras iniciar sesión. */
  synchCart: () => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartValue | null>(null);

/** Totales del carrito de invitado, calculados en cliente. */
function guestTotals(items: CartItem[]): [number, number] {
  let total = 0;
  let compareTotal = 0;

  items.forEach((item) => {
    total += parseFloat(item.product.price) * item.count;
    compareTotal += parseFloat(item.product.compare_price) * item.count;
  });

  return [
    parseFloat(total.toFixed(2)),
    parseFloat(compareTotal.toFixed(2)),
  ];
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [amount, setAmount] = useState(0);
  const [compareAmount, setCompareAmount] = useState(0);
  const [totalItems, setTotalItems] = useState(0);

  /** Fija el carrito de invitado y recalcula sus derivados. */
  const applyGuestCart = useCallback((next: CartItem[]) => {
    writeGuestCart(next);
    const [total, compareTotal] = guestTotals(next);
    setItems(next);
    setAmount(total);
    setCompareAmount(compareTotal);
    setTotalItems(next.length);
  }, []);

  const refresh = useCallback(async () => {
    if (hasAccessToken()) {
      try {
        const [serverItems, [total, compareTotal], count] = await Promise.all([
          cartApi.getItems(),
          cartApi.getTotal(),
          cartApi.getItemTotal(),
        ]);

        setItems(serverItems);
        setAmount(total);
        setCompareAmount(compareTotal);
        setTotalItems(count);
      } catch {
        // Si el backend falla dejamos el carrito como estaba.
      }
      return;
    }

    applyGuestCart(readGuestCart());
  }, [applyGuestCart]);

  // Recarga al montar y cada vez que cambia el estado de sesión.
  useEffect(() => {
    void refresh();
  }, [refresh, isAuthenticated]);

  const addItem = useCallback(
    async (product: Product) => {
      if (hasAccessToken()) {
        await cartApi.addItem(product.id);
        await refresh();
        return;
      }

      const current = readGuestCart();
      const alreadyIn = current.some(
        (item) => item.product.id.toString() === product.id.toString()
      );

      applyGuestCart(alreadyIn ? current : [...current, { product, count: 1 }]);
    },
    [applyGuestCart, refresh]
  );

  const updateItem = useCallback(
    async (item: CartItem, count: number) => {
      if (hasAccessToken()) {
        await cartApi.updateItem(item.product.id, count);
        await refresh();
        return;
      }

      const next = readGuestCart().map((cartItem) =>
        cartItem.product.id.toString() === item.product.id.toString()
          ? { ...cartItem, count }
          : cartItem
      );

      applyGuestCart(next);
    },
    [applyGuestCart, refresh]
  );

  const removeItem = useCallback(
    async (item: CartItem) => {
      if (hasAccessToken()) {
        await cartApi.removeItem(item.product.id);
        await refresh();
        return;
      }

      const next = readGuestCart().filter(
        (cartItem) => cartItem.product.id.toString() !== item.product.id.toString()
      );

      applyGuestCart(next);
    },
    [applyGuestCart, refresh]
  );

  const emptyCart = useCallback(async () => {
    if (hasAccessToken()) {
      await cartApi.emptyCart();
    } else {
      clearGuestCart();
    }

    setItems([]);
    setAmount(0);
    setCompareAmount(0);
    setTotalItems(0);
  }, []);

  const synchCart = useCallback(async () => {
    const guestItems = readGuestCart();
    if (guestItems.length === 0) return;

    await cartApi.synchCart(guestItems);
    clearGuestCart();
    await refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      items,
      amount,
      compareAmount,
      totalItems,
      addItem,
      updateItem,
      removeItem,
      emptyCart,
      synchCart,
      refresh,
    }),
    [
      items,
      amount,
      compareAmount,
      totalItems,
      addItem,
      updateItem,
      removeItem,
      emptyCart,
      synchCart,
      refresh,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
