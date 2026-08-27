"use client";

/**
 * Perfil del usuario. Sustituye al par `profile` del antiguo
 * store de Redux. El Navbar y el Sidebar leen de aquí la foto.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as profileApi from "@/lib/api/profile";
import { hasAccessToken } from "@/lib/storage";
import type { UserProfile } from "@/lib/types";
import { useAlert } from "./AlertContext";
import { useAuth } from "./AuthContext";

interface ProfileValue {
  profile: UserProfile | null;
  refresh: () => Promise<void>;
  update: (formData: FormData) => Promise<boolean>;
}

const ProfileContext = createContext<ProfileValue | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { setAlert } = useAlert();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const refresh = useCallback(async () => {
    if (!hasAccessToken()) return;

    try {
      setProfile(await profileApi.getUserProfile());
    } catch {
      // Sin perfil disponible se deja el valor anterior.
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh, isAuthenticated]);

  const update = useCallback(
    async (formData: FormData) => {
      try {
        setProfile(await profileApi.updateUserProfile(formData));
        setAlert("Perfil actualizado correctamente", "green");
        return true;
      } catch {
        setAlert("No se pudo actualizar el perfil", "red");
        return false;
      }
    },
    [setAlert]
  );

  const value = useMemo(
    () => ({ profile, refresh, update }),
    [profile, refresh, update]
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile debe usarse dentro de <ProfileProvider>");
  return ctx;
}
