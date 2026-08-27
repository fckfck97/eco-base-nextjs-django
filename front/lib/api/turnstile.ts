/**
 * Configuración pública de Cloudflare Turnstile.
 * La site key vive en el backend (junto a la secret key), así que el front la
 * pide una sola vez y reutiliza la misma promesa en toda la sesión.
 */

import { api, jsonConfig } from "../http";

interface TurnstileConfig {
  site_key: string;
}

let cached: Promise<string> | null = null;

/** GET /api/turnstile/ — site key pública del widget. */
export function fetchTurnstileSiteKey(): Promise<string> {
  if (!cached) {
    cached = api
      .get<TurnstileConfig>("/api/turnstile/", jsonConfig)
      .then((res) => res.data.site_key ?? "")
      .catch((err) => {
        cached = null;
        throw err;
      });
  }
  return cached;
}
