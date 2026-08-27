"use client";

import Link from "next/link";
import { Navigate } from "@/lib/router";
import { InfinitySpin } from "react-loader-spinner";
import AuthShell from "@/components/auth/AuthShell";
import { useState, useEffect, useRef } from "react";
import { useAlert } from "@/context/AlertContext";
import { useAuth } from "@/context/AuthContext";
import TurnstileWidget, {
  type TurnstileHandle,
} from "@/components/security/TurnstileWidget";

interface SignupFormData {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  re_password: string;
  terms: boolean;
}

const Signup = () => {
  const { signup, loading } = useAuth();
  const { setAlert } = useAlert();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [accountCreated, setAccountCreated] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileHandle>(null);

  const [formData, setFormData] = useState<SignupFormData>({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    re_password: "",
    terms: false,
  });

  const { first_name, last_name, email, password, re_password, terms } =
    formData;

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (terms) {
      // `signup` ya alerta del resultado; aquí solo limpiamos el formulario.
      const created = await signup(
        first_name,
        last_name,
        email,
        password,
        re_password,
        turnstileToken
      );

      if (created) {
        setAccountCreated(true);
        window.scrollTo(0, 0);
        setFormData({
          first_name: "",
          last_name: "",
          email: "",
          password: "",
          re_password: "",
          terms: false,
        });
      } else {
        setTurnstileToken("");
        turnstileRef.current?.reset();
      }
    } else {
      window.scrollTo(0, 0);
      setAlert("Debes aceptar los términos y condiciones", "red");
    }
  };

  if (accountCreated) return <Navigate to="/login" />;

  return (
    <AuthShell
      title="Crea tu cuenta"
      subtitle="Para seguir tus pedidos y guardar favoritos"
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-brand-700 hover:text-brand-600">
            Inicia sesión
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field">
            <span className="label">Nombre</span>
            <input
              name="first_name"
              value={first_name}
              onChange={onChange}
              type="text"
              required
              className="input"
            />
          </label>

          <label className="field">
            <span className="label">Apellidos</span>
            <input
              name="last_name"
              value={last_name}
              onChange={onChange}
              type="text"
              required
              className="input"
            />
          </label>
        </div>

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

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field">
            <span className="label">Contraseña</span>
            <input
              name="password"
              value={password}
              onChange={onChange}
              type="password"
              minLength={8}
              required
              className="input"
            />
          </label>

          <label className="field">
            <span className="label">Repite la contraseña</span>
            <input
              name="re_password"
              value={re_password}
              onChange={onChange}
              type="password"
              minLength={8}
              required
              className="input"
            />
          </label>
        </div>

        <label className="flex items-start gap-2.5 text-[13px] leading-relaxed text-body">
          <input
            type="checkbox"
            name="terms"
            checked={terms}
            onChange={onChange}
            className="mt-0.5 h-4 w-4 rounded border-line-strong text-brand-500 focus:ring-brand-500/30"
          />
          Acepto los términos y condiciones y la política de privacidad.
        </label>

        <TurnstileWidget
          ref={turnstileRef}
          action="signup"
          onVerify={setTurnstileToken}
          onExpire={() => setTurnstileToken("")}
        />

        <button
          type="submit"
          className="btn-primary btn-lg w-full"
          disabled={loading || !turnstileToken}
        >
          {loading ? <InfinitySpin color="#1A2E05" width="80" /> : "Crear cuenta"}
        </button>
      </form>
    </AuthShell>
  );
};

export default Signup;
