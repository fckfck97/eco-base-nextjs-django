/** Lista de deseos del usuario autenticado (`back/apps/wishlist/`). */

import { api, authConfig, authReadConfig } from "../http";
import type { WishlistItem } from "../types";

interface WishlistResponse {
  wishlist: WishlistItem[];
}

interface ItemTotalResponse {
  total_items: number;
}

/** GET /api/wishlist/wishlist-items — ítems guardados. */
export async function getWishlistItems(): Promise<WishlistItem[]> {
  const res = await api.get<WishlistResponse>(
    "/api/wishlist/wishlist-items",
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo cargar la lista de deseos");
  return res.data.wishlist;
}

/** POST /api/wishlist/add-item — añade un producto a la lista. */
export async function addWishlistItem(productId: string): Promise<WishlistItem[]> {
  const res = await api.post<WishlistResponse>(
    "/api/wishlist/add-item",
    { product_id: productId },
    authConfig()
  );

  if (res.status !== 201) throw new Error("No se pudo añadir a la lista de deseos");
  return res.data.wishlist;
}

/** GET /api/wishlist/get-item-total — número de ítems guardados. */
export async function getWishlistItemTotal(): Promise<number> {
  const res = await api.get<ItemTotalResponse>(
    "/api/wishlist/get-item-total",
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo contar la lista de deseos");
  return res.data.total_items;
}

/** DELETE /api/wishlist/remove-item — quita un producto de la lista. */
export async function removeWishlistItem(productId: string): Promise<WishlistItem[]> {
  const res = await api.delete<WishlistResponse>("/api/wishlist/remove-item", {
    ...authConfig(),
    data: { product_id: productId },
  });

  if (res.status !== 200) throw new Error("No se pudo quitar de la lista de deseos");
  return res.data.wishlist;
}
