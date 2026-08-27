/** Perfil del usuario autenticado (`back/apps/user_profile/`). */

import { api, authReadConfig } from "../http";
import type { UserProfile } from "../types";

interface ProfileResponse {
  profile: UserProfile;
}

/** GET /api/profile/user — perfil de la sesión actual. */
export async function getUserProfile(): Promise<UserProfile> {
  const res = await api.get<ProfileResponse>("/api/profile/user", authReadConfig());
  if (res.status !== 200) throw new Error("No se pudo cargar el perfil");
  return res.data.profile;
}

/**
 * PUT /api/profile/update — actualiza el perfil.
 * Se envía como `FormData` porque puede incluir la foto; axios fija el
 * `Content-Type` con el boundary correcto por sí solo.
 */
export async function updateUserProfile(formData: FormData): Promise<UserProfile> {
  const res = await api.put<ProfileResponse>(
    "/api/profile/update",
    formData,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo actualizar el perfil");
  return res.data.profile;
}
