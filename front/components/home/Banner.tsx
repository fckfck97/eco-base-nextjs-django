"use client";

import Image from "next/image";
import Link from "next/link";
import {
  IconArrowUpRight,
  IconCheck,
  IconLeaf2,
  IconSparkles,
  IconStarFilled,
} from "@tabler/icons-react";
import type { CategoryWithChildren } from "@/lib/types";
import { storeConfig } from "@/store.config";

interface Props {
  categories?: CategoryWithChildren[];
  productCount?: number;
}

export default function Banner({ categories = [], productCount }: Props) {
  return (
    <section className="relative overflow-hidden border-b border-line/70">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_15%,rgb(var(--brand-100)/0.82),transparent_28rem),radial-gradient(circle_at_88%_78%,#F5ECDD,transparent_25rem)]" />
      <div className="texture-noise absolute inset-0" />

      <div className="section-shell relative grid min-h-[650px] items-center gap-12 py-14 lg:grid-cols-[0.92fr_1.08fr] lg:py-20">
        <div className="relative z-10 max-w-2xl animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-300/50 bg-white/70 px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-brand-700 shadow-sm backdrop-blur">
            <IconSparkles className="h-3.5 w-3.5" />
            {storeConfig.hero.eyebrow}
          </div>

          <h1 className="mt-6 max-w-[11ch] text-[46px] font-extrabold leading-[0.97] tracking-[-0.055em] text-ink sm:text-[62px] lg:text-[72px]">
            {storeConfig.hero.title}
          </h1>

          <p className="mt-6 max-w-[57ch] text-[16px] leading-[1.75] text-body sm:text-[17px]">
            {storeConfig.hero.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary btn-lg group">
              {storeConfig.hero.primaryAction}
              <IconArrowUpRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link href="/search" className="btn-ghost btn-lg">
              {storeConfig.hero.secondaryAction}
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5">
            {[
              `Envío gratis desde ${storeConfig.commerce.currencySymbol}${storeConfig.commerce.freeShippingFrom}`,
              `${storeConfig.commerce.returnsDays} días para cambios`,
              "Selección responsable",
            ].map((perk) => (
              <li key={perk} className="flex items-center gap-2 text-[12.5px] font-medium text-body">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-500/15">
                  <IconCheck className="h-3.5 w-3.5 text-brand-700" />
                </span>
                {perk}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto h-[510px] w-full max-w-[620px] animate-fade-up animation-delay-200 sm:h-[570px]">
          <div className="absolute left-[5%] top-[3%] h-[82%] w-[68%] overflow-hidden rounded-[2rem] bg-[#EEEDE5] shadow-[0_35px_80px_rgba(38,48,30,0.16)]">
            <Image
              src="/products/set-bolsas-reutilizables.webp"
              alt="Bolsas reutilizables de algodón"
              fill
              priority
              sizes="(max-width: 1024px) 70vw, 38vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/10 via-transparent to-white/5" />
          </div>

          <div className="absolute bottom-[2%] right-[2%] h-[43%] w-[43%] animate-float-soft overflow-hidden rounded-[1.6rem] border-[6px] border-white bg-[#E9EBE3] shadow-[0_24px_55px_rgba(38,48,30,0.18)]">
            <Image
              src="/products/aceite-corporal-almendras.webp"
              alt="Aceite corporal de almendras"
              fill
              sizes="(max-width: 1024px) 40vw, 22vw"
              className="object-cover"
            />
          </div>

          <div className="glass absolute right-[1%] top-[7%] flex items-center gap-3 rounded-[1rem] px-4 py-3 animate-fade-up animation-delay-400">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-brand-ink">
              <IconLeaf2 className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Colección</span>
              <span className="block text-[13px] font-bold text-ink">{categories.length || 5} mundos para explorar</span>
            </span>
          </div>

          <div className="glass absolute bottom-[8%] left-0 flex items-center gap-3 rounded-[1rem] px-4 py-3 animate-fade-up animation-delay-300">
            <div className="flex text-amber-500">
              {[0, 1, 2, 3, 4].map((star) => <IconStarFilled key={star} className="h-3.5 w-3.5" />)}
            </div>
            <span className="text-[12px] font-semibold text-body">
              {productCount ? `${productCount} productos seleccionados` : "Curaduría para cada día"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
