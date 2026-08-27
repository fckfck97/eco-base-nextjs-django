/**
 * Acceso a Web Storage a prueba de SSR.
 *
 * Reparto acordado:
 * - **sessionStorage**: tokens JWT. La sesión muere al cerrar la pestaña y no se
 *   comparte entre pestañas, lo que reduce la superficie de un XSS persistente.
 * - **localStorage**: carrito de invitado. Sobrevive al cierre de la pestaña para
 *   no perder la compra de quien todavía no tiene cuenta.
 */

import type { CartItem } from "./types";

const ACCESS_KEY = "access";
const REFRESH_KEY = "refresh";
const CART_KEY = "cart";

const isBrowser = () => typeof window !== "undefined";

/* -------------------------------------------------------------------------- */
/* sessionStorage — credenciales                                              */
/* -------------------------------------------------------------------------- */

function readSession(key: string): string | null {
  if (!isBrowser()) return null;
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    // Modo privado o cookies de sitio bloqueadas.
    return null;
  }
}

function writeSession(key: string, value: string): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Sin almacenamiento disponible: la sesión vive solo en memoria.
  }
}

function removeSession(key: string): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Nada que limpiar.
  }
}

export const getAccessToken = (): string | null => readSession(ACCESS_KEY);
export const getRefreshToken = (): string | null => readSession(REFRESH_KEY);

export function setTokens(access: string, refresh?: string): void {
  writeSession(ACCESS_KEY, access);
  if (refresh) writeSession(REFRESH_KEY, refresh);
}

export function setAccessToken(access: string): void {
  writeSession(ACCESS_KEY, access);
}

export function clearTokens(): void {
  removeSession(ACCESS_KEY);
  removeSession(REFRESH_KEY);
}

/** `true` si hay un access token guardado en esta pestaña. */
export const hasAccessToken = (): boolean => getAccessToken() !== null;

/* -------------------------------------------------------------------------- */
/* localStorage — carrito de invitado                                         */
/* -------------------------------------------------------------------------- */

export function readGuestCart(): CartItem[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    // JSON corrupto o almacenamiento bloqueado: se empieza con carrito vacío.
    return [];
  }
}

export function writeGuestCart(items: CartItem[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  } catch {
    // Cuota agotada o almacenamiento bloqueado.
  }
}

export function clearGuestCart(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(CART_KEY);
  } catch {
    // Nada que limpiar.
  }
}
