/**
 * Cliente HTTP contra el backend Django.
 *
 * El backend usa SimpleJWT con `AUTH_HEADER_TYPES = ('JWT',)`, así que la
 * cabecera es `Authorization: JWT <token>` — no `Bearer`.
 */

import axios, { type AxiosRequestConfig } from "axios";
import { getAccessToken } from "./storage";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const api = axios.create({ baseURL: API_URL });

/** Cabeceras para lecturas públicas. */
export const jsonConfig: AxiosRequestConfig = {
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
};

/** Cabeceras con el JWT de la pestaña actual. */
export function authConfig(): AxiosRequestConfig {
  return {
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `JWT ${getAccessToken()}`,
    },
  };
}

/** Igual que `authConfig` pero sin `Content-Type` (peticiones GET/DELETE). */
export function authReadConfig(): AxiosRequestConfig {
  return {
    headers: {
      Accept: "application/json",
      Authorization: `JWT ${getAccessToken()}`,
    },
  };
}

/** Cabeceras para envíos `multipart/form-data` autenticados. */
export function authMultipartConfig(): AxiosRequestConfig {
  return {
    headers: {
      Accept: "application/json",
      "Content-Type": "multipart/form-data",
      Authorization: `JWT ${getAccessToken()}`,
    },
  };
}

/**
 * Convierte una ruta de media del backend en URL absoluta.
 * Los serializers devuelven rutas relativas (`/media/...`).
 */
export function mediaUrl(path: string | null | undefined): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/products/")) return path;
  return `${API_URL}${path}`;
}
