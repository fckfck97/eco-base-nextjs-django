"use client";

import Layout from '@/hocs/Layout';
import Link from "next/link";
import { Navigate } from "@/lib/router";
import { useParams } from "next/navigation";
import { useRef, useState } from 'react';
import { InfinitySpin } from 'react-loader-spinner';
import { useAuth } from "@/context/AuthContext";
import StoreLogo from "@/components/brand/StoreLogo";
import TurnstileWidget, {
  type TurnstileHandle,
} from "@/components/security/TurnstileWidget";
const Activate = () => {
  // La ruta es app/activate/[uid]/[token], así que ambos llegan siempre.
  const params = useParams<{ uid: string; token: string }>();
  const { activate, loading } = useAuth();
  const [activated, setActivated] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileHandle>(null);

  const activate_account = async () => {
    const uid = params.uid;
    const token = params.token;

    // `activate` ya muestra la alerta de éxito o de error.
    const activatedOk = await activate(uid, token, turnstileToken);

    if (activatedOk) {
      setActivated(true);
    } else {
      setTurnstileToken("");
      turnstileRef.current?.reset();
    }
  };

  if (activated && !loading) return <Navigate to="/login" />;

  return (
    <Layout>
      <div className="min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <StoreLogo className="mx-auto" />
          <h2 className="mt-6 text-center text-[28px] font-extrabold text-ink">
            Activa tu cuenta para disfrutar todos nuestros servicios
          </h2>
          <p className="mt-2 text-center text-sm text-muted">
            O{' '}
            <Link
              href="/resend_activation"
              className="font-medium text-brand-700 hover:text-brand-600"
            >
              Reenviar enlace de activación
            </Link>
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="card p-6 sm:p-8">
            <TurnstileWidget
              ref={turnstileRef}
              action="activation"
              onVerify={setTurnstileToken}
              onExpire={() => setTurnstileToken("")}
              className="mb-5"
            />
            {loading ? (
              <button
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-500"
                disabled
              >
                <InfinitySpin color="#fff" width="20" />
              </button>
            ) : (
              <button
                onClick={activate_account}
                disabled={!turnstileToken}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-500 hover:bg-brand-400"
              >
                Activar Cuenta
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Activate;
