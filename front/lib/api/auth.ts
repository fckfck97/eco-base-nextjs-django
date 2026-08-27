/**
 * Autenticación contra Djoser + SimpleJWT.
 * Los antiguos action creators de Redux viven aquí como funciones planas:
 * devuelven datos y lanzan en caso de error.
 */

import axios from "axios";
import { api, authReadConfig, jsonConfig } from "../http";
import { getAccessToken, getRefreshToken } from "../storage";
import type { User } from "../types";

export interface TokenPair {
  access: string;
  refresh: string;
}

/** Mensaje legible a partir de un error de axios. */
export function apiErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return "Error conectando con el servidor, intenta más tarde.";
    const data = err.response.data as Record<string, unknown> | undefined;
    if (data) {
      const first = Object.values(data)[0];
      if (typeof first === "string") return first;
      if (Array.isArray(first) && typeof first[0] === "string") return first[0];
    }
  }
  return fallback;
}

/** POST /auth/jwt/verify/ — comprueba que el access token de la pestaña sigue vivo. */
export async function checkAuthenticated(): Promise<boolean> {
  const token = getAccessToken();
  if (!token) return false;

  try {
    const res = await api.post("/auth/jwt/verify/", { token }, jsonConfig);
    return res.status === 200;
  } catch {
    return false;
  }
}

/** POST /auth/users/ — alta de cuenta; el backend envía el correo de activación. */
export async function signup(
  first_name: string,
  last_name: string,
  email: string,
  password: string,
  re_password: string,
  turnstile_token: string
): Promise<User> {
  const res = await api.post<User>(
    "/auth/users/",
    { first_name, last_name, email, password, re_password, turnstile_token },
    jsonConfig
  );

  if (res.status !== 201) throw new Error("Error al crear cuenta");
  return res.data;
}

/** GET /auth/users/me/ — usuario de la sesión actual. */
export async function loadUser(): Promise<User | null> {
  if (!getAccessToken()) return null;

  try {
    const res = await api.get<User>("/auth/users/me/", authReadConfig());
    return res.status === 200 ? res.data : null;
  } catch {
    return null;
  }
}

/** POST /auth/jwt/create/ — devuelve el par de tokens. */
export async function login(
  email: string,
  password: string,
  turnstile_token: string
): Promise<TokenPair> {
  const res = await api.post<TokenPair>(
    "/auth/jwt/create/",
    { email, password, turnstile_token },
    jsonConfig
  );

  if (res.status !== 200) throw new Error("Error al iniciar sesión.");
  return res.data;
}

/**
 * POST /auth/o/google-oauth2/ — intercambia `state` y `code` por tokens.
 * Djoser espera los parámetros en la query, no en el cuerpo.
 */
export async function googleAuthenticate(
  state: string,
  code: string
): Promise<TokenPair> {
  const formBody = new URLSearchParams({ state, code }).toString();

  const res = await api.post<TokenPair>(
    `/auth/o/google-oauth2/?${formBody}`,
    undefined,
    { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
  );

  return res.data;
}

/** POST /auth/users/activation/ — activa la cuenta con el enlace del correo. */
export async function activate(
  uid: string,
  token: string,
  turnstile_token: string
): Promise<void> {
  const res = await api.post(
    "/auth/users/activation/",
    { uid, token, turnstile_token },
    jsonConfig
  );
  if (res.status !== 204) throw new Error("Error activando cuenta");
}

/** POST /auth/users/resend_activation/ — reenvía el correo de activación. */
export async function resendActivation(
  email: string,
  turnstile_token: string
): Promise<void> {
  const res = await api.post(
    "/auth/users/resend_activation/",
    { email, turnstile_token },
    jsonConfig
  );
  if (res.status !== 204) throw new Error("Error al enviar el correo de activación.");
}

/** POST /auth/jwt/refresh/ — renueva el access token. Devuelve `null` si no hay refresh. */
export async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  try {
    const res = await api.post<{ access: string }>(
      "/auth/jwt/refresh/",
      { refresh },
      jsonConfig
    );
    return res.status === 200 ? res.data.access : null;
  } catch {
    return null;
  }
}

/** POST /auth/users/reset_password/ — envía el correo de recuperación. */
export async function resetPassword(
  email: string,
  turnstile_token: string
): Promise<void> {
  const res = await api.post(
    "/auth/users/reset_password/",
    { email, turnstile_token },
    jsonConfig
  );
  if (res.status !== 204) throw new Error("Error al enviar el correo de recuperación.");
}

/** POST /auth/users/reset_password_confirm/ — fija la nueva contraseña. */
export async function resetPasswordConfirm(
  uid: string,
  token: string,
  new_password: string,
  re_new_password: string,
  turnstile_token: string
): Promise<void> {
  if (new_password !== re_new_password) {
    throw new Error("Las contraseñas no coinciden");
  }

  const res = await api.post(
    "/auth/users/reset_password_confirm/",
    { uid, token, new_password, re_new_password, turnstile_token },
    jsonConfig
  );

  if (res.status !== 204) throw new Error("Error al restablecer tu contraseña");
}
