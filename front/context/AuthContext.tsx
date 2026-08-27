"use client";

/**
 * Sesión del usuario. Sustituye al par `auth` del antiguo store de Redux.
 * Los tokens viven en sessionStorage (ver `lib/storage.ts`), así que la sesión
 * es por pestaña y se pierde al cerrarla.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as authApi from "@/lib/api/auth";
import { clearTokens, hasAccessToken, setAccessToken, setTokens } from "@/lib/storage";
import type { User } from "@/lib/types";
import { useAlert } from "./AlertContext";

interface AuthValue {
  /** `null` mientras no se ha comprobado la sesión. */
  isAuthenticated: boolean | null;
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, turnstileToken: string) => Promise<boolean>;
  signup: (
    first_name: string,
    last_name: string,
    email: string,
    password: string,
    re_password: string,
    turnstileToken: string
  ) => Promise<boolean>;
  googleAuthenticate: (state: string, code: string) => Promise<boolean>;
  activate: (uid: string, token: string, turnstileToken: string) => Promise<boolean>;
  resendActivation: (email: string, turnstileToken: string) => Promise<boolean>;
  resetPassword: (email: string, turnstileToken: string) => Promise<boolean>;
  resetPasswordConfirm: (
    uid: string,
    token: string,
    new_password: string,
    re_new_password: string,
    turnstileToken: string
  ) => Promise<boolean>;
  logout: () => void;
  loadUser: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setAlert } = useAlert();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  const loadUser = useCallback(async () => {
    const loaded = await authApi.loadUser();
    setUser(loaded);
  }, []);

  // Al montar: renueva el access token, verifica la sesión y carga el usuario.
  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      const renewed = await authApi.refreshAccessToken();
      if (renewed) setAccessToken(renewed);

      const ok = await authApi.checkAuthenticated();
      if (cancelled) return;

      setIsAuthenticated(ok);
      if (ok) await loadUser();
    };

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [loadUser]);

  const login = useCallback(
    async (email: string, password: string, turnstileToken: string) => {
      setLoading(true);
      try {
        const tokens = await authApi.login(email, password, turnstileToken);
        setTokens(tokens.access, tokens.refresh);
        setIsAuthenticated(true);
        await loadUser();
        setAlert("Inicio de sesión con éxito", "green");
        return true;
      } catch (err) {
        setIsAuthenticated(false);
        setAlert(authApi.apiErrorMessage(err, "Error al iniciar sesión."), "red");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [loadUser, setAlert]
  );

  const signup = useCallback(
    async (
      first_name: string,
      last_name: string,
      email: string,
      password: string,
      re_password: string,
      turnstileToken: string
    ) => {
      setLoading(true);
      try {
        await authApi.signup(
          first_name,
          last_name,
          email,
          password,
          re_password,
          turnstileToken
        );
        setAlert(
          "Te enviamos un correo, por favor activa tu cuenta. Revisa el correo de spam",
          "green"
        );
        return true;
      } catch (err) {
        setAlert(authApi.apiErrorMessage(err, "Error al crear cuenta"), "red");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAlert]
  );

  const googleAuthenticate = useCallback(
    async (state: string, code: string) => {
      if (hasAccessToken()) return true;

      try {
        const tokens = await authApi.googleAuthenticate(state, code);
        setTokens(tokens.access, tokens.refresh);
        setIsAuthenticated(true);
        await loadUser();
        setAlert("Inicio de sesión con éxito", "green");
        return true;
      } catch (err) {
        setIsAuthenticated(false);
        setAlert(authApi.apiErrorMessage(err, "Error al iniciar sesión."), "red");
        return false;
      }
    },
    [loadUser, setAlert]
  );

  const activate = useCallback(
    async (uid: string, token: string, turnstileToken: string) => {
      setLoading(true);
      try {
        await authApi.activate(uid, token, turnstileToken);
        setAlert("Cuenta activada correctamente", "green");
        return true;
      } catch (err) {
        setAlert(authApi.apiErrorMessage(err, "Error activando cuenta"), "red");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAlert]
  );

  const resendActivation = useCallback(
    async (email: string, turnstileToken: string) => {
      setLoading(true);
      try {
        await authApi.resendActivation(email, turnstileToken);
        setAlert("Se envió el correo de activación correctamente!", "green");
        return true;
      } catch (err) {
        setAlert(
          authApi.apiErrorMessage(err, "Error al enviar el correo de activación."),
          "red"
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAlert]
  );

  const resetPassword = useCallback(
    async (email: string, turnstileToken: string) => {
      setLoading(true);
      try {
        await authApi.resetPassword(email, turnstileToken);
        setAlert(
          "Hemos enviado un correo electrónico para cambiar tu contraseña!",
          "green"
        );
        return true;
      } catch (err) {
        setAlert(
          authApi.apiErrorMessage(err, "Error al enviar el correo de recuperación."),
          "red"
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAlert]
  );

  const resetPasswordConfirm = useCallback(
    async (
      uid: string,
      token: string,
      new_password: string,
      re_new_password: string,
      turnstileToken: string
    ) => {
      setLoading(true);
      try {
        await authApi.resetPasswordConfirm(
          uid,
          token,
          new_password,
          re_new_password,
          turnstileToken
        );
        setAlert("Tu contraseña se restableció correctamente", "green");
        return true;
      } catch (err) {
        setAlert(
          authApi.apiErrorMessage(err, "Error al restablecer tu contraseña"),
          "red"
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [setAlert]
  );

  const logout = useCallback(() => {
    clearTokens();
    setIsAuthenticated(false);
    setUser(null);
    setAlert("Has cerrado sesión exitosamente!", "green");
  }, [setAlert]);

  const value = useMemo(
    () => ({
      isAuthenticated,
      user,
      loading,
      login,
      signup,
      googleAuthenticate,
      activate,
      resendActivation,
      resetPassword,
      resetPasswordConfirm,
      logout,
      loadUser,
    }),
    [
      isAuthenticated,
      user,
      loading,
      login,
      signup,
      googleAuthenticate,
      activate,
      resendActivation,
      resetPassword,
      resetPasswordConfirm,
      logout,
      loadUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
