"use client";

import Link from "next/link";
import { IconArrowLeft, IconLeaf2, IconSearch } from "@tabler/icons-react";
import Layout from "@/hocs/Layout";

export default function NotFoundView() {
  return (
    <Layout>
      <section className="section-shell flex min-h-[64vh] items-center justify-center py-16">
        <div className="relative w-full max-w-2xl overflow-hidden rounded-[1.8rem] border border-line bg-white px-6 py-14 text-center shadow-[0_24px_70px_rgba(30,43,23,0.09)] sm:px-12">
          <div className="texture-noise absolute inset-0" />
          <div className="absolute -right-16 -top-20 h-52 w-52 rounded-full bg-brand-100/70 blur-2xl" />
          <div className="relative">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[1rem] bg-brand-500 text-brand-ink shadow-[0_12px_30px_rgb(var(--brand-500)/0.25)]">
              <IconLeaf2 className="h-7 w-7" />
            </span>
            <span className="eyebrow mt-7 block text-brand-700">Error 404</span>
            <h1 className="mt-3 text-[36px] font-extrabold leading-tight text-ink sm:text-[48px]">
              Esta página tomó otro camino.
            </h1>
            <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-muted">
              Puede que el enlace haya cambiado o que el producto ya no esté disponible. Te ayudamos a volver a lo importante.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/" className="btn-primary btn-lg"><IconArrowLeft className="h-4 w-4" /> Volver al inicio</Link>
              <Link href="/search" className="btn-ghost btn-lg"><IconSearch className="h-4 w-4" /> Buscar productos</Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
