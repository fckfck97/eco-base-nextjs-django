"use client";

import Link from "next/link";
import { IconArrowUpRight } from "@tabler/icons-react";
import ProductCard from "@/components/product/ProductCard";
import type { Product } from "@/lib/types";

interface Props {
  /** Productos que llegan desde la página; puede no haber cargado todavía. */
  data?: Product[];
}

export default function ProductsArrival({ data }: Props) {
  if (!data || data.length === 0) return null;

  return (
    <section className="section-shell pb-16 lg:pb-24">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow text-brand-700">Nuevas historias</span>
          <h2 className="section-heading mt-2">Recién llegados</h2>
          <p className="mt-2 text-[13.5px] text-muted">
            Objetos que acaban de entrar a nuestra selección.
          </p>
        </div>
        <Link href="/shop" className="link-arrow shrink-0">
          Ver colección <IconArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-5">
        {data.map((product, index) => (
          <div key={product.id} className="animate-fade-up" style={{ animationDelay: `${index * 90}ms` }}>
            <ProductCard product={product} priority={index === 0} />
          </div>
        ))}
      </div>
    </section>
  );
}
