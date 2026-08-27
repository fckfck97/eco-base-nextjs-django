"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { IconArrowUpRight, IconLoader2, IconPhoto, IconShoppingBag } from "@tabler/icons-react";
import { useAlert } from "@/context/AlertContext";
import { useCart } from "@/context/CartContext";
import { useShopPrompts } from "@/hooks/useShopPrompts";
import { mediaUrl } from "@/lib/http";
import { productImage } from "@/lib/productAssets";
import type { Product } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import Stars from "./Stars";

interface Props {
  product: Product;
  priority?: boolean;
}

/** Tarjeta de catálogo compartida por home, tienda y búsqueda. */
export default function ProductCard({ product, priority = false }: Props) {
  const { addItem, refresh } = useCart();
  const { setAlert } = useAlert();
  const { promptCartAdded } = useShopPrompts();
  const [adding, setAdding] = useState(false);

  const price = Number(product.price);
  const compare = Number(product.compare_price);
  const discount = compare > price ? Math.round((1 - price / compare) * 100) : 0;
  const categoryName =
    typeof product.category === "string" ? null : product.category?.name;
  const image = productImage(product.name, mediaUrl(product.get_thumbnail));
  const rating = Number(product.average_rating ?? 0);
  const reviewCount = Number(product.review_count ?? 0);
  const inStock = product.quantity > 0;

  const addToCart = async () => {
    if (!inStock || adding) return;
    setAdding(true);
    try {
      await addItem(product);
      await refresh();
      await promptCartAdded(product.name);
    } catch {
      setAlert("No pudimos agregar el producto. Intenta de nuevo.", "red");
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.1rem] border border-line bg-white shadow-[0_1px_2px_rgba(16,20,16,0.04)] transition duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_16px_40px_rgba(31,41,24,0.10)]">
      <Link
        href={`/product/${product.id}`}
        className="relative block aspect-square overflow-hidden bg-[#F3F4EF]"
        aria-label={`Ver ${product.name}`}
      >
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-[1.035]"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-line-strong">
            <IconPhoto className="h-10 w-10" />
          </span>
        )}

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {discount > 0 ? (
            <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
              -{discount}%
            </span>
          ) : (
            <span />
          )}
          {!inStock && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-danger shadow-sm backdrop-blur">
              Agotado
            </span>
          )}
        </div>
        <span className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 translate-y-3 items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-[11.5px] font-bold text-ink opacity-0 shadow-sm backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:inline-flex">
          Ver producto <IconArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-[1.1rem]">
        {categoryName && <span className="eyebrow text-brand-700">{categoryName}</span>}

        <Link href={`/product/${product.id}`} className="mt-1.5">
          <h3 className="line-clamp-2 min-h-[2.6rem] font-display text-[14px] font-bold leading-[1.3] text-ink transition-colors group-hover:text-brand-700 sm:text-[15px]">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex min-h-5 items-center gap-2">
          <Stars rating={rating} size="sm" />
          <span className="text-[11.5px] font-semibold text-body">{rating.toFixed(1)}</span>
          <span className="text-[11.5px] text-faint">({reviewCount})</span>
        </div>

        <div className="mt-auto flex items-baseline gap-2 pt-3">
          <span className="font-display text-[18px] font-extrabold text-ink">
            {formatMoney(price)}
          </span>
          {discount > 0 && (
            <span className="text-[12px] text-faint line-through">
              {formatMoney(compare)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={addToCart}
          disabled={!inStock || adding}
          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[0.7rem] bg-ink px-3 text-[12.5px] font-bold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-line disabled:text-faint sm:text-[13px]"
        >
          {adding ? (
            <IconLoader2 className="h-4 w-4 animate-spin" />
          ) : (
            <IconShoppingBag className="h-4 w-4" />
          )}
          {inStock ? (adding ? "Agregando…" : "Agregar al carrito") : "Sin stock"}
        </button>
      </div>
    </article>
  );
}
