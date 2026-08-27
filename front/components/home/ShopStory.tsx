import Image from "next/image";
import Link from "next/link";
import { IconArrowRight, IconLeaf2 } from "@tabler/icons-react";

export default function ShopStory() {
  return (
    <section className="section-shell py-16 lg:py-24">
      <div className="relative overflow-hidden rounded-[1.8rem] bg-[#172016] text-white shadow-[0_28px_80px_rgba(20,30,17,0.18)]">
        <div className="texture-noise absolute inset-0 opacity-60" />
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[360px] overflow-hidden lg:min-h-[520px]">
            <Image
              src="/products/kit-huerto-urbano.webp"
              alt="Kit para crear un huerto urbano"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition duration-1000 hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/35 to-transparent lg:bg-gradient-to-r" />
          </div>

          <div className="relative flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
            <span className="flex h-11 w-11 items-center justify-center rounded-[0.8rem] bg-brand-500 text-brand-ink">
              <IconLeaf2 className="h-6 w-6" />
            </span>
            <span className="eyebrow mt-7 text-brand-400">Nuestra forma de elegir</span>
            <h2 className="mt-3 max-w-[12ch] text-[32px] font-extrabold leading-[1.04] sm:text-[42px]">
              Lo sostenible también puede ser simple.
            </h2>
            <p className="mt-5 max-w-[50ch] text-[14px] leading-[1.75] text-white/68">
              Buscamos materiales honestos, procesos más limpios y objetos que no necesites reemplazar cada temporada. No prometemos perfección: sí mejores decisiones, explicadas con claridad.
            </p>

            <div className="mt-7 grid grid-cols-3 gap-3 border-y border-white/10 py-5">
              {[['23+', 'productos'], ['5', 'categorías'], ['100%', 'seleccionado']].map(([value, label]) => (
                <div key={label}>
                  <strong className="block font-display text-xl font-extrabold text-white">{value}</strong>
                  <span className="mt-0.5 block text-[10.5px] uppercase tracking-[0.07em] text-white/45">{label}</span>
                </div>
              ))}
            </div>

            <Link href="/shop" className="mt-7 inline-flex w-fit items-center gap-2 text-[13px] font-bold text-brand-400 transition-all hover:gap-3 hover:text-brand-300">
              Conocer la colección <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
