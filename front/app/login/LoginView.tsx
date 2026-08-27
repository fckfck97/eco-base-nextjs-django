"use client";

// src/components/auth/Login.js
import AuthShell from "@/components/auth/AuthShell";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Navigate } from "@/lib/router";
import { InfinitySpin } from "react-loader-spinner";
import { useAuth } from "@/context/AuthContext";
import { API_URL } from "@/lib/http";
import axios from "axios";
import TurnstileWidget, {
  type TurnstileHandle,
} from "@/components/security/TurnstileWidget";

interface LoginFormData {
  email: string;
  password: string;
}

const Login = () => {
  const { login, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });

  const { email, password } = formData;

  const [activated, setActivated] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileHandle>(null);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // `login` ya muestra la alerta correspondiente al resultado.
    const logged = await login(email, password, turnstileToken);

    if (logged) {
      setActivated(true);
    } else {
      setTurnstileToken("");
      turnstileRef.current?.reset();
    }
  };

  const continueWithGoogle = async () => {
    if (!turnstileToken) return;

    try {
        const redirectUri = `${window.location.origin}/google`;
        const params = new URLSearchParams({
          redirect_uri: redirectUri,
          turnstile_token: turnstileToken,
        });
        const res = await axios.get<{ authorization_url: string }>(
          `${API_URL}/auth/o/google-oauth2/?${params.toString()}`
        );

        window.location.replace(res.data.authorization_url);
    } catch {
        setTurnstileToken("");
        turnstileRef.current?.reset();
    }
};
  if (activated || isAuthenticated) return <Navigate to="/" />;

  return (
    <AuthShell
      title="Inicia sesión"
      subtitle="Entra para ver tus pedidos y terminar tu compra"
      footer={
        <>
          ¿Todavía no tienes cuenta?{" "}
          <Link href="/signup" className="font-semibold text-brand-700 hover:text-brand-600">
            Regístrate
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <label className="field">
          <span className="label">Correo electrónico</span>
          <input
            name="email"
            value={email}
            onChange={onChange}
            type="email"
            placeholder="tu@correo.com"
            required
            className="input"
          />
        </label>

        <label className="field">
          <span className="label">Contraseña</span>
          <input
            name="password"
            value={password}
            onChange={onChange}
            type="password"
            placeholder="••••••••"
            required
            className="input"
          />
        </label>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-[13px] text-body">
            <input
              type="checkbox"
              name="remember-me"
              className="h-4 w-4 rounded border-line-strong text-brand-500 focus:ring-brand-500/30"
            />
            Recuérdame
          </label>
          <Link
            href="/reset_password"
            className="text-[13px] font-semibold text-brand-700 hover:text-brand-600"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <TurnstileWidget
          ref={turnstileRef}
          action="login"
          onVerify={setTurnstileToken}
          onExpire={() => setTurnstileToken("")}
        />

        <button
          type="submit"
          className="btn-primary btn-lg w-full"
          disabled={loading || !turnstileToken}
        >
          {loading ? <InfinitySpin color="#1A2E05" width="80" /> : "Iniciar sesión"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs text-faint">o</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <button
        type="button"
        onClick={() => void continueWithGoogle()}
        className="btn-ghost w-full"
        disabled={loading || !turnstileToken}
      >
        Continuar con Google
      </button>
    </AuthShell>
  );
};

export default Login;
