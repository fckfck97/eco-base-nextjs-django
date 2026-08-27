/**
 * Catálogo de productos (`back/apps/product/urls.py`).
 *
 * Las vistas públicas devuelven la lista envuelta en una clave (`products`,
 * `related_products`, ...); aquí se desenvuelve y se devuelve el array pelado.
 */

import { api, authMultipartConfig, authReadConfig, jsonConfig } from "../http";
import type { PaginatedResponse, Product } from "../types";

/** Cuerpo de `POST /api/product/by/search`. */
export interface FilterProductsPayload {
  /** UUID de la categoría o `"0"` para todas. */
  category_id: string;
  price_range: string;
  sort_by: string;
  order: string;
}

/** Cuerpo de `POST /api/product/search`. */
export interface SearchProductsPayload {
  search: string;
  /** UUID de la categoría o `"0"` para todas. */
  category_id: string;
}

/** GET /api/product/get-products — listado público (el backend limita a 6). */
export async function getProducts(): Promise<Product[]> {
  const res = await api.get<{ products: Product[] }>(
    "/api/product/get-products",
    jsonConfig
  );

  if (res.status !== 200) throw new Error("No se pudieron obtener los productos");
  return res.data.products;
}

/** GET /api/product/get-products — los 3 más recientes. */
export async function getProductsByArrival(): Promise<Product[]> {
  const res = await api.get<{ products: Product[] }>(
    "/api/product/get-products?sortBy=date_created&order=desc&limit=3",
    jsonConfig
  );

  if (res.status !== 200) throw new Error("No se pudieron obtener las novedades");
  return res.data.products;
}

/**
 * GET /api/product/get-products — los más vendidos.
 * Sin `limit` se omite el parámetro y el backend aplica su valor por defecto;
 * antes se enviaba `limit=null` y la vista respondía con error.
 */
export async function getProductsBySold(limit: number | null = null): Promise<Product[]> {
  const params = new URLSearchParams({ sortBy: "sold", order: "desc" });
  if (limit !== null) params.set("limit", String(limit));

  const res = await api.get<{ products: Product[] }>(
    `/api/product/get-products?${params.toString()}`,
    jsonConfig
  );

  if (res.status !== 200) throw new Error("No se pudieron obtener los más vendidos");
  return res.data.products;
}

/** GET /api/product/product/:productId — detalle público. */
export async function getProduct(productId: string): Promise<Product> {
  const res = await api.get<{ product: Product }>(
    `/api/product/product/${productId}`,
    jsonConfig
  );

  if (res.status !== 200) throw new Error("No se pudo obtener el producto");
  return res.data.product;
}

/**
 * GET /api/product/related/:productId — hasta 3 productos de la misma categoría.
 * Cuando no hay relacionados el backend responde 200 con `{ error }`: eso no es
 * un fallo, se traduce a lista vacía.
 */
export async function getRelatedProducts(productId: string): Promise<Product[]> {
  const res = await api.get<{ related_products?: Product[]; error?: string }>(
    `/api/product/related/${productId}`,
    jsonConfig
  );

  if (res.status !== 200) throw new Error("No se pudieron obtener los productos relacionados");
  return res.data.related_products ?? [];
}

/**
 * POST /api/product/by/search — filtrado por categoría, precio y orden.
 * Sin coincidencias el backend responde 200 con `{ error }` → lista vacía.
 */
export async function getFilteredProducts(
  payload: FilterProductsPayload
): Promise<Product[]> {
  const res = await api.post<{ filtered_products?: Product[]; error?: string }>(
    "/api/product/by/search",
    payload,
    jsonConfig
  );

  if (res.status !== 200) throw new Error("No se pudieron filtrar los productos");
  return res.data.filtered_products ?? [];
}

/** POST /api/product/search — búsqueda por texto acotada a una categoría. */
export async function getSearchProducts(
  payload: SearchProductsPayload
): Promise<Product[]> {
  const res = await api.post<{ search_products: Product[] }>(
    "/api/product/search",
    payload,
    jsonConfig
  );

  if (res.status !== 200) throw new Error("No se pudo completar la búsqueda");
  return res.data.search_products;
}

/** GET /api/product/products/list/ — listado paginado del panel (requiere JWT). */
export async function getProductsList(): Promise<PaginatedResponse<Product>> {
  const res = await api.get<PaginatedResponse<Product>>(
    "/api/product/products/list/",
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo obtener el listado de productos");
  return res.data;
}

/**
 * GET /api/product/products/list/?p=:p — página del listado del panel.
 * `MediumSetPagination` define `page_query_param = 'p'`; con `page` el
 * parámetro se ignoraba y siempre volvía la primera página.
 */
export async function getProductsListPage(
  p: number | string
): Promise<PaginatedResponse<Product>> {
  const res = await api.get<PaginatedResponse<Product>>(
    `/api/product/products/list/?p=${p}`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo obtener la página de productos");
  return res.data;
}

/** GET /api/product/products/:id — detalle del panel (requiere JWT). */
export async function getProductDetail(id: string): Promise<Product> {
  const res = await api.get<{ product: Product }>(
    `/api/product/products/${id}`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo obtener el detalle del producto");
  return res.data.product;
}

/** Campos que aceptan el alta y la edición del panel. */
export interface ProductPayload {
  name: string;
  description: string;
  price: string;
  compare_price: string;
  category: string;
  quantity: string;
  active: boolean;
  /**
   * El backend expone las imágenes como `ProductImage` de solo lectura, así que
   * este campo viaja pero hoy no crea ninguna imagen. Ver nota en el README.
   */
  photo?: File | null;
}

function toFormData(payload: ProductPayload): FormData {
  const form = new FormData();
  form.append("name", payload.name);
  form.append("description", payload.description);
  form.append("price", payload.price);
  form.append("compare_price", payload.compare_price);
  form.append("category", payload.category);
  form.append("quantity", payload.quantity);
  form.append("active", String(payload.active));
  if (payload.photo) form.append("photo", payload.photo);
  return form;
}

/** POST /api/product/products/create/ */
export async function createProduct(payload: ProductPayload): Promise<Product> {
  const res = await api.post<Product>(
    "/api/product/products/create/",
    toFormData(payload),
    authMultipartConfig()
  );

  if (res.status !== 201) throw new Error("No se pudo crear el producto");
  return res.data;
}

/** PUT /api/product/products/update/:id/ */
export async function updateProduct(
  id: string,
  payload: ProductPayload
): Promise<Product> {
  const res = await api.put<Product>(
    `/api/product/products/update/${id}/`,
    toFormData(payload),
    authMultipartConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo actualizar el producto");
  return res.data;
}

/** DELETE /api/product/products/delete/:id/ */
export async function deleteProduct(id: string): Promise<string> {
  const res = await api.delete<{ success?: string }>(
    `/api/product/products/delete/${id}/`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo eliminar el producto");
  return res.data.success ?? "Producto eliminado";
}
