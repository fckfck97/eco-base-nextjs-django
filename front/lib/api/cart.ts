/**
 * Carrito del usuario autenticado (`back/apps/cart/`).
 * El carrito de invitado no pasa por aquí: vive en localStorage y lo gestiona
 * `context/CartContext.tsx`.
 */

import { api, authConfig, authReadConfig } from "../http";
import type { CartItem } from "../types";

interface CartResponse {
  cart: CartItem[];
}

interface TotalResponse {
  total_cost: number;
  total_compare_cost: number;
}

interface ItemTotalResponse {
  total_items: number;
}

/** POST /api/cart/add-item — añade un producto al carrito del servidor. */
export async function addItem(productId: string): Promise<CartItem[]> {
  const res = await api.post<CartResponse>(
    "/api/cart/add-item",
    { product_id: productId },
    authConfig()
  );

  if (res.status !== 201) throw new Error("No se pudo añadir el producto al carrito");
  return res.data.cart;
}

/** GET /api/cart/cart-items — ítems del carrito del servidor. */
export async function getItems(): Promise<CartItem[]> {
  const res = await api.get<CartResponse>("/api/cart/cart-items", authReadConfig());
  if (res.status !== 200) throw new Error("No se pudo cargar el carrito");
  return res.data.cart;
}

/** GET /api/cart/get-total — importe total y total comparativo. */
export async function getTotal(): Promise<[number, number]> {
  const res = await api.get<TotalResponse>("/api/cart/get-total", authReadConfig());
  if (res.status !== 200) throw new Error("No se pudo calcular el total del carrito");
  return [res.data.total_cost, res.data.total_compare_cost];
}

/** GET /api/cart/get-item-total — número de ítems distintos en el carrito. */
export async function getItemTotal(): Promise<number> {
  const res = await api.get<ItemTotalResponse>(
    "/api/cart/get-item-total",
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo contar los ítems del carrito");
  return res.data.total_items;
}

/** PUT /api/cart/update-item — cambia la cantidad de un producto. */
export async function updateItem(
  productId: string,
  count: number
): Promise<CartItem[]> {
  const res = await api.put<CartResponse & { error?: string }>(
    "/api/cart/update-item",
    { product_id: productId, count },
    authConfig()
  );

  // La vista devuelve 200 con `error` cuando no hay stock suficiente.
  if (res.status !== 200 || res.data.error) {
    throw new Error(res.data.error ?? "No se pudo actualizar el producto");
  }
  return res.data.cart;
}

/** DELETE /api/cart/remove-item — quita un producto del carrito. */
export async function removeItem(productId: string): Promise<CartItem[]> {
  const res = await api.delete<CartResponse>("/api/cart/remove-item", {
    ...authConfig(),
    data: { product_id: productId },
  });

  if (res.status !== 200) throw new Error("No se pudo eliminar el producto del carrito");
  return res.data.cart;
}

/** DELETE /api/cart/empty-cart — vacía el carrito del servidor. */
export async function emptyCart(): Promise<void> {
  const res = await api.delete("/api/cart/empty-cart", authReadConfig());
  if (res.status !== 200) throw new Error("No se pudo vaciar el carrito");
}

/**
 * PUT /api/cart/synch — vuelca el carrito de invitado en la cuenta recién
 * autenticada.
 */
export async function synchCart(items: CartItem[]): Promise<void> {
  const cart_items = items.map((item) => ({
    product_id: item.product.id,
    count: item.count,
  }));

  const res = await api.put("/api/cart/synch", { cart_items }, authConfig());
  if (res.status !== 201) throw new Error("No se pudo sincronizar el carrito");
}
