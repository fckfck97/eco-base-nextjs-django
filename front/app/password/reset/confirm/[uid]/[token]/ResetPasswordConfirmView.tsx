"use client";

import Layout from '@/hocs/Layout'
import { useState, useEffect, useRef } from 'react'
import Link from "next/link";
import { Navigate } from "@/lib/router";
import { useParams } from "next/navigation";
import {InfinitySpin} from 'react-loader-spinner'
import { useAuth } from "@/context/AuthContext";
import StoreLogo from "@/components/brand/StoreLogo";
import TurnstileWidget, {
  type TurnstileHandle,
} from "@/components/security/TurnstileWidget";

interface ResetPasswordConfirmFormData {
  new_password: string;
  re_new_password: string;
}

const ResetPasswordConfirm = () => {
  // La ruta es app/password/reset/confirm/[uid]/[token].
  const params = useParams<{ uid: string; token: string }>()
  const { resetPasswordConfirm, loading } = useAuth();

  const [requestSent, setRequestSent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileHandle>(null);

  useEffect(() => {
    window.scrollTo(0,0)
  }, [])

  const [formData, setFormData] = useState<ResetPasswordConfirmFormData>({
    new_password: '',
    re_new_password: ''
  })

  const { 
    new_password,
    re_new_password
  } = formData;

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) =>{
    e.preventDefault();
    const uid = params.uid
    const token = params.token

    // El backend valida que ambas contraseñas coincidan y la alerta la lanza el contexto.
    const changed = await resetPasswordConfirm(
      uid,
      token,
      new_password,
      re_new_password,
      turnstileToken
    )
    if (changed)
      setRequestSent(true);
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
          <h2 className="mt-6 text-center text-[28px] font-extrabold text-ink">Ingresa tu Nueva Contraseña</h2>
          
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="card p-6 sm:p-8">
            <form onSubmit={e=>onSubmit(e)} className="space-y-6">
              <div>
                <label htmlFor="email" className="label">
                  Nueva Contraseña
                </label>
                <div className="mt-1">
                  <input
                    name="new_password"
                    value={new_password}
                    onChange={e=>onChange(e)}
                    type="password"
                    placeholder="Nueva Contraseña"
                    required
                    className="input"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="email" className="label">
                  Repetir Contraseña
                </label>
                <div className="mt-1">
                  <input
                    name="re_new_password"
                    value={re_new_password}
                    onChange={e=>onChange(e)}
                    type="password"
                    placeholder="Repetir Contraseña"
                    required
                    className="input"
                  />
                </div>
              </div>

              <TurnstileWidget
                ref={turnstileRef}
                action="reset_password_confirm"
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
              Cambiar Contraseña
            </button>}
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default ResetPasswordConfirm
