/**
 * Reseñas de producto (`back/apps/reviews/urls.py`).
 *
 * Las vistas arman el diccionario a mano: `user` llega como el nombre del autor,
 * no como objeto, así que el tipo es un subconjunto de `Review`.
 */

import { api, authConfig, authReadConfig, jsonConfig } from "../http";
import { hasAccessToken } from "../storage";
import type { Review } from "../types";

/** Reseña tal y como la devuelven las vistas de este módulo. */
export type ProductReview = Pick<Review, "id" | "rating" | "comment" | "date_created"> & {
  /** Nombre del autor (`review.user.first_name`). */
  user: string;
};

/** Cuerpo de la creación y la actualización de una reseña. */
export interface ReviewPayload {
  rating: number | string;
  comment: string;
}

/** El detalle propio llega vacío si el usuario no ha reseñado el producto. */
function isProductReview(value: Partial<ProductReview>): value is ProductReview {
  return typeof value.id === "string";
}

/** Valoraciones admitidas por el filtro; cualquier otra cae en 5.0. */
const RATING_STEPS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5];

/** Normaliza la valoración al formato decimal que espera el backend. */
function toRatingParam(rating: number): string {
  return RATING_STEPS.includes(rating) ? rating.toFixed(1) : "5.0";
}

/** GET /api/reviews/get-reviews/:productId — reseñas públicas del producto. */
export async function getReviews(productId: string): Promise<ProductReview[]> {
  const res = await api.get<{ reviews: ProductReview[] }>(
    `/api/reviews/get-reviews/${productId}`,
    jsonConfig
  );

  if (res.status !== 200) throw new Error("No se pudieron obtener las reseñas");
  return res.data.reviews;
}

/**
 * GET /api/reviews/get-review/:productId — reseña propia del producto.
 * El backend devuelve `{}` cuando el usuario aún no ha reseñado: eso es `null`.
 */
export async function getReview(productId: string): Promise<ProductReview | null> {
  if (!hasAccessToken()) throw new Error("No hay sesión activa");

  const res = await api.get<{ review: Partial<ProductReview> }>(
    `/api/reviews/get-review/${productId}`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo obtener tu reseña");

  const { review } = res.data;
  return isProductReview(review) ? review : null;
}

/** POST /api/reviews/create-review/:productId — crea la reseña del usuario. */
export async function createReview(
  productId: string,
  payload: ReviewPayload
): Promise<{ review: ProductReview; reviews: ProductReview[] }> {
  if (!hasAccessToken()) throw new Error("No hay sesión activa");

  const res = await api.post<{ review: ProductReview; reviews: ProductReview[] }>(
    `/api/reviews/create-review/${productId}`,
    payload,
    authConfig()
  );

  if (res.status !== 201) throw new Error("No se pudo crear la reseña");
  return res.data;
}

/** PUT /api/reviews/update-review/:productId — actualiza la reseña del usuario. */
export async function updateReview(
  productId: string,
  payload: ReviewPayload
): Promise<{ review: ProductReview; reviews: ProductReview[] }> {
  if (!hasAccessToken()) throw new Error("No hay sesión activa");

  const res = await api.put<{ review: ProductReview; reviews: ProductReview[] }>(
    `/api/reviews/update-review/${productId}`,
    payload,
    authConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo actualizar la reseña");
  return res.data;
}

/** DELETE /api/reviews/delete-review/:productId — devuelve las reseñas restantes. */
export async function deleteReview(productId: string): Promise<ProductReview[]> {
  if (!hasAccessToken()) throw new Error("No hay sesión activa");

  // El cuerpo vacío se conserva del código original: la vista lo espera.
  const res = await api.delete<{ reviews: ProductReview[] }>(
    `/api/reviews/delete-review/${productId}`,
    { ...authReadConfig(), data: {} }
  );

  if (res.status !== 200) throw new Error("No se pudo eliminar la reseña");
  return res.data.reviews;
}

/** GET /api/reviews/filter-reviews/:productId?rating= — reseñas por valoración. */
export async function filterReviews(
  productId: string,
  rating: number
): Promise<ProductReview[]> {
  const res = await api.get<{ reviews: ProductReview[] }>(
    `/api/reviews/filter-reviews/${productId}?rating=${toRatingParam(rating)}`,
    jsonConfig
  );

  if (res.status !== 200) throw new Error("No se pudieron filtrar las reseñas");
  return res.data.reviews;
}
