import Image from "next/image";
import Link from "next/link";
import { IconArrowUpRight } from "@tabler/icons-react";
import type { CategoryWithChildren } from "@/lib/types";

const VISUALS = [
  "/products/set-bolsas-reutilizables.webp",
  "/products/crema-facial-aloe.webp",
  "/products/cafe-origen-tostado.webp",
  "/products/camiseta-algodon-organico.webp",
  "/products/kit-huerto-urbano.webp",
];

export default function CategoryShowcase({ categories }: { categories: CategoryWithChildren[] }) {
  if (!categories.length) return null;

  return (
    <section className="section-shell py-16 lg:py-20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow text-brand-700">Compra a tu manera</span>
          <h2 className="section-heading mt-2">Explora por categoría</h2>
          <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted">
            Una selección organizada para encontrar rápido lo que hace bien a tu rutina.
          </p>
        </div>
        <Link href="/shop" className="link-arrow shrink-0">Ver todas <IconArrowUpRight className="h-4 w-4" /></Link>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
        {categories.slice(0, 5).map((category, index) => (
          <Link
            key={category.id}
            href="/shop"
            className={`group relative min-h-[230px] overflow-hidden rounded-[1.2rem] bg-surface shadow-[0_1px_2px_rgba(16,20,16,0.05)] sm:min-h-[290px] ${index === 0 ? "col-span-2 sm:col-span-1" : ""}`}
          >
            <Image
              src={VISUALS[index % VISUALS.length]}
              alt=""
              fill
              sizes="(max-width: 640px) 50vw, 20vw"
              className="object-cover transition duration-700 group-hover:scale-[1.06]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/5 to-transparent transition group-hover:from-ink/85" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
              <span className="block font-display text-[15px] font-bold leading-tight sm:text-[17px]">{category.name}</span>
              <span className="mt-1 flex items-center gap-1 text-[11.5px] text-white/75">
                {category.sub_categories?.length ?? 0} colecciones
                <IconArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
