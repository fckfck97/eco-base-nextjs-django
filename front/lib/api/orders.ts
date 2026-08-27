/**
 * Pedidos del usuario autenticado (`back/apps/orders/urls.py`).
 *
 * Las vistas no serializan el modelo completo: arman un diccionario a mano, por
 * eso los tipos de este módulo son subconjuntos de `Order` / `OrderItem`.
 */

import { api, authReadConfig } from "../http";
import { hasAccessToken } from "../storage";
import type { Order, OrderItem } from "../types";

/** Fila del historial: lo que devuelve `get-orders` por cada pedido. */
export type OrderSummary = Pick<
  Order,
  | "status"
  | "transaction_id"
  | "amount"
  | "shipping_price"
  | "date_issued"
  | "address_line_1"
  | "address_line_2"
>;

/** Línea de un pedido dentro del detalle. */
export type OrderDetailItem = Pick<OrderItem, "name" | "price" | "count">;

/** Detalle de un pedido; las líneas llegan en `order_items`, no en `items`. */
export type OrderDetail = Pick<
  Order,
  | "status"
  | "transaction_id"
  | "amount"
  | "full_name"
  | "address_line_1"
  | "address_line_2"
  | "city"
  | "state_province_region"
  | "postal_zip_code"
  | "country_region"
  | "telephone_number"
  | "shipping_name"
  | "shipping_time"
  | "shipping_price"
  | "date_issued"
> & { order_items: OrderDetailItem[] };

/** GET /api/orders/get-orders — historial del usuario en sesión. */
export async function listOrders(): Promise<OrderSummary[]> {
  if (!hasAccessToken()) throw new Error("No hay sesión activa");

  const res = await api.get<{ orders: OrderSummary[] }>(
    "/api/orders/get-orders",
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudieron obtener los pedidos");
  return res.data.orders;
}

/** GET /api/orders/get-order/:transactionId — detalle de un pedido. */
export async function getOrderDetail(transactionId: string): Promise<OrderDetail> {
  if (!hasAccessToken()) throw new Error("No hay sesión activa");

  const res = await api.get<{ order: OrderDetail }>(
    `/api/orders/get-order/${transactionId}`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo obtener el detalle del pedido");
  return res.data.order;
}
