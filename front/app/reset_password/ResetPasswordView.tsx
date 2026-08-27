"use client";

import Layout from '@/hocs/Layout'
import { useState, useEffect, useRef } from 'react'
import Link from "next/link";
import { Navigate } from "@/lib/router";
import {InfinitySpin} from 'react-loader-spinner'
import { useAuth } from "@/context/AuthContext";
import StoreLogo from "@/components/brand/StoreLogo";
import TurnstileWidget, {
  type TurnstileHandle,
} from "@/components/security/TurnstileWidget";

interface ResetPasswordFormData {
  email: string;
}

const ResetPassword = () => {
  const { resetPassword, loading } = useAuth();

  useEffect(() => {
    window.scrollTo(0,0)
  }, [])

  const [requestSent, setRequestSent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileHandle>(null);

  const [formData, setFormData] = useState<ResetPasswordFormData>({
    email: '',
  })

  const { 
    email,
  } = formData;

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) =>{
    e.preventDefault();
    // `resetPassword` ya alerta del resultado; solo redirigimos si salió bien.
    const sent = await resetPassword(email, turnstileToken);
    if (sent)
      setRequestSent(true)
    else {
      setTurnstileToken("");
      turnstileRef.current?.reset();
    }
  }

  if (requestSent && !loading)
        return <Navigate to='/' />;

  return (
    <Layout>
      <div className="min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <StoreLogo className="mx-auto" />
          <h2 className="mt-6 text-center text-[28px] font-extrabold text-ink">Recuperar Contraseña</h2>
          
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="card p-6 sm:p-8">
            <form onSubmit={e=>onSubmit(e)} className="space-y-6">
              <div>
                <label htmlFor="email" className="label">
                  Correo Electrónico
                </label>
                <div className="mt-1">
                  <input
                    name="email"
                    value={email}
                    onChange={e=>onChange(e)}
                    type="email"
                    placeholder="Ingresa tu correo electrónico"
                    required
                    className="input"
                  />
                </div>
              </div>

              <TurnstileWidget
                ref={turnstileRef}
                action="reset_password"
                onVerify={setTurnstileToken}
                onExpire={() => setTurnstileToken("")}
              />

              <div>
                {loading ? 
                <button
                className="btn-primary w-full"
              >
                <InfinitySpin
                color="#fff"
                width="20"
                />
              </button>:
              <button
              type="submit"
              disabled={!turnstileToken}
              className="btn-primary w-full"
            >
              Enviar Correo de Recuperación
            </button>}
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default ResetPassword
