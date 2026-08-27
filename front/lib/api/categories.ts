/** Categorías del catálogo (`back/apps/category/`). */

import { api, authConfig, authReadConfig, jsonConfig } from "../http";
import type { Category, CategoryWithChildren, PaginatedResponse } from "../types";

interface CategoriesResponse {
  categories: CategoryWithChildren[];
}

interface MainCategoriesResponse {
  main_categories: Category[];
}

/** GET /api/category/categories — árbol público que consume el menú. */
export async function getCategories(): Promise<CategoryWithChildren[]> {
  const res = await api.get<CategoriesResponse>("/api/category/categories", jsonConfig);
  if (res.status !== 200) throw new Error("No se pudieron cargar las categorías");
  return res.data.categories;
}

/** GET /api/category/categories/list/ — listado paginado para el panel. */
export async function getCategoriesList(): Promise<PaginatedResponse<Category>> {
  const res = await api.get<PaginatedResponse<Category>>(
    "/api/category/categories/list/",
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo cargar el listado de categorías");
  return res.data;
}

/**
 * GET /api/category/categories/list/?p= — página concreta del listado.
 * `MediumSetPagination` define `page_query_param = 'p'`; con `page` el
 * parámetro se ignoraba y siempre volvía la primera página.
 */
export async function getCategoriesListPage(
  page: number
): Promise<PaginatedResponse<Category>> {
  const res = await api.get<PaginatedResponse<Category>>(
    `/api/category/categories/list/?p=${page}`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo cargar el listado de categorías");
  return res.data;
}

/** GET /api/category/categories/:id/ — detalle de una categoría. */
export async function getCategory(id: string): Promise<Category> {
  const res = await api.get<Category>(
    `/api/category/categories/${id}/`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo cargar la categoría");
  return res.data;
}

/** GET /api/category/main-categories/ — categorías raíz (sin padre). */
export async function getMainCategories(): Promise<Category[]> {
  const res = await api.get<MainCategoriesResponse>(
    "/api/category/main-categories/",
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudieron cargar las categorías principales");
  return res.data.main_categories;
}

/** Campos del alta y la edición de categorías. */
export interface CategoryPayload {
  name: string;
  /** UUID de la categoría padre, o `null` para una categoría raíz. */
  parent: string | null;
}

/** POST /api/category/categories/create/ */
export async function createCategory(payload: CategoryPayload): Promise<Category> {
  const res = await api.post<Category>(
    "/api/category/categories/create/",
    payload,
    authConfig()
  );

  if (res.status !== 201) throw new Error("No se pudo crear la categoría");
  return res.data;
}

/** PUT /api/category/categories/update/:id/ */
export async function updateCategory(
  id: string,
  payload: CategoryPayload
): Promise<Category> {
  const res = await api.put<Category>(
    `/api/category/categories/update/${id}/`,
    payload,
    authConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo actualizar la categoría");
  return res.data;
}

/** DELETE /api/category/categories/delete/:id/ — arrastra las subcategorías. */
export async function deleteCategory(id: string): Promise<string> {
  const res = await api.delete<{ success?: string }>(
    `/api/category/categories/delete/${id}/`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo eliminar la categoría");
  return res.data.success ?? "Categoría eliminada";
}
