"use client";

import Link from "next/link";
import { IconArrowRight, IconCheck, IconPackage } from "@tabler/icons-react";
import Layout from "@/hocs/Layout";
import { Navigate } from "@/lib/router";
import { useAuth } from "@/context/AuthContext";
import { storeConfig } from "@/store.config";

export default function ThankYouView() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/" />;

  return (
    <Layout>
      <section className="section-shell flex min-h-[68vh] items-center justify-center py-16">
        <div className="glass relative w-full max-w-2xl overflow-hidden rounded-[1.8rem] px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="texture-noise absolute inset-0" />
          <div className="relative">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-500 text-brand-ink shadow-[0_14px_35px_rgb(var(--brand-500)/0.28)]">
              <IconCheck className="h-8 w-8" stroke={2.5} />
            </span>
            <span className="eyebrow mt-7 block text-brand-700">Pedido confirmado</span>
            <h1 className="mt-3 text-[34px] font-extrabold leading-tight text-ink sm:text-[46px]">
              Gracias por elegir mejor.
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-[14px] leading-relaxed text-muted">
              Recibimos tu pedido en {storeConfig.brand.name}. Te avisaremos cuando esté listo para salir; mientras tanto puedes revisar su estado desde tu cuenta.
            </p>

            <div className="mx-auto mt-7 flex max-w-md items-center gap-3 rounded-[0.9rem] bg-brand-50 px-4 py-3 text-left">
              <IconPackage className="h-5 w-5 shrink-0 text-brand-700" />
              <span className="text-[12.5px] font-semibold text-body">Prepararemos cada producto con empaque de bajo impacto.</span>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/dashboard/payments" className="btn-primary btn-lg">Ver mi pedido <IconArrowRight className="h-4 w-4" /></Link>
              <Link href="/shop" className="btn-ghost btn-lg">Seguir comprando</Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
