/**
 * Opciones de envío (`back/apps/shipping/urls.py`).
 */

import { api, authConfig, authReadConfig, jsonConfig } from "../http";
import type { PaginatedResponse, Shipping } from "../types";

/** GET /api/shipping/get-shipping-options — opciones públicas del checkout. */
export async function getShippingOptions(): Promise<Shipping[]> {
  const res = await api.get<{ shipping_options: Shipping[] }>(
    "/api/shipping/get-shipping-options",
    jsonConfig
  );

  if (res.status !== 200) throw new Error("No se pudieron obtener las opciones de envío");
  return res.data.shipping_options;
}

/** GET /api/shipping/shipping/list/ — listado paginado del panel (requiere JWT). */
export async function getShippingList(): Promise<PaginatedResponse<Shipping>> {
  const res = await api.get<PaginatedResponse<Shipping>>(
    "/api/shipping/shipping/list/",
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo obtener el listado de envíos");
  return res.data;
}

/** GET /api/shipping/shipping/list/?p=:p — página del listado del panel. */
export async function getShippingListPage(
  p: number | string
): Promise<PaginatedResponse<Shipping>> {
  const res = await api.get<PaginatedResponse<Shipping>>(
    `/api/shipping/shipping/list/?p=${p}`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo obtener la página de envíos");
  return res.data;
}

/** GET /api/shipping/shipping/:id/ — detalle de una opción de envío. */
export async function getShipping(id: string): Promise<Shipping> {
  const res = await api.get<Shipping>(
    `/api/shipping/shipping/${id}/`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo obtener la opción de envío");
  return res.data;
}

/** Campos del alta y la edición de opciones de envío. */
export interface ShippingPayload {
  name: string;
  time_to_delivery: string;
  price: string;
}

/** POST /api/shipping/shipping/create/ */
export async function createShipping(payload: ShippingPayload): Promise<void> {
  const res = await api.post("/api/shipping/shipping/create/", payload, authConfig());
  if (res.status !== 201) throw new Error("No se pudo crear la opción de envío");
}

/** PUT /api/shipping/shipping/update/:id/ */
export async function updateShipping(
  id: string,
  payload: ShippingPayload
): Promise<void> {
  const res = await api.put(
    `/api/shipping/shipping/update/${id}/`,
    payload,
    authConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo actualizar la opción de envío");
}

/** DELETE /api/shipping/shipping/delete/:id/ */
export async function deleteShipping(id: string): Promise<string> {
  const res = await api.delete<{ success?: string }>(
    `/api/shipping/shipping/delete/${id}/`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo eliminar la opción de envío");
  return res.data.success ?? "Opción de envío eliminada";
}
