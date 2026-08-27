"use client";

import Layout from '@/hocs/Layout';
import { useRef, useState } from 'react';
import { InfinitySpin } from 'react-loader-spinner';
import Link from "next/link";
import { useNavigate } from "@/lib/router";
import { useAuth } from "@/context/AuthContext";
import StoreLogo from "@/components/brand/StoreLogo";
import TurnstileWidget, {
  type TurnstileHandle,
} from "@/components/security/TurnstileWidget";

interface ResendActivationFormData {
  email: string;
}

const ResendActivation = () => {
  const { resendActivation, loading } = useAuth();
  const [formData, setFormData] = useState<ResendActivationFormData>({
    email: '',
  });
  const navigate = useNavigate();
  const [requestSent, setRequestSent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileHandle>(null);

  const { email } = formData;

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // `resendActivation` se encarga de las alertas de éxito y de error.
    const sent = await resendActivation(email, turnstileToken);

    if (sent) {
      window.scrollTo(0, 0);
      setRequestSent(true);
      setFormData({ email: '' });
      navigate('/login');
    } else {
      setTurnstileToken("");
      turnstileRef.current?.reset();
    }
  };

  return (
    <Layout>
      <div className="min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        {/* Logo and Heading */}
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <StoreLogo className="mx-auto" />
          <h2 className="mt-6 text-center text-[28px] font-extrabold text-ink">
            Reenviar enlace de activación
          </h2>
          <p className="mt-2 text-center text-sm text-muted">
            O{' '}
            <Link
              href="/login"
              className="font-medium text-brand-700 hover:text-brand-600"
            >
              Iniciar sesión
            </Link>
          </p>
        </div>

        {/* Form */}
        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="card p-6 sm:p-8">
            <form onSubmit={e => onSubmit(e)} className="space-y-6">
              {/* Email Input */}
              <div>
                <label
                  htmlFor="email"
                  className="label"
                >
                  Correo Electrónico
                </label>
                <div className="mt-1">
                  <input
                    name="email"
                    value={email}
                    onChange={e => onChange(e)}
                    type="email"
                    placeholder="Ingresa tu correo electrónico"
                    required
                    className="appearance-none block w-full px-3 py-2 border border-line
                      rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-500
                      focus:border-brand-500 sm:text-sm"
                  />
                </div>
              </div>

              <TurnstileWidget
                ref={turnstileRef}
                action="resend_activation"
                onVerify={setTurnstileToken}
                onExpire={() => setTurnstileToken("")}
              />

              {/* Submit Button */}
              <div>
                {loading ? (
                  <button
                    className="w-full flex justify-center py-2 px-4 border border-transparent
                      rounded-md shadow-sm text-sm font-medium text-white bg-brand-500"
                    disabled
                  >
                    <InfinitySpin color="#fff" width="20" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!turnstileToken}
                    className="w-full flex justify-center py-2 px-4 border border-transparent
                      rounded-md shadow-sm text-sm font-medium text-white bg-brand-500 hover:bg-brand-400"
                  >
                    Reenviar Correo de Activación
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ResendActivation;
