"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconCheck, IconClock, IconPhoto, IconTrash } from "@tabler/icons-react";
import { useAlert } from "@/context/AlertContext";
import { useCart } from "@/context/CartContext";
import { useModal } from "@/context/ModalContext";
import { mediaUrl } from "@/lib/http";
import { productImage } from "@/lib/productAssets";
import { formatMoney } from "@/lib/format";
import type { CartItem as CartItemType } from "@/lib/types";

interface Props {
  item: CartItemType;
  count: number;
  /** Bandera del contenedor: se invierte para forzar la recarga del carrito. */
  render: boolean;
  setRender: (render: boolean) => void;
}

const CartItem = ({ item, count, render, setRender }: Props) => {
  const { updateItem, removeItem } = useCart();
  const { setAlert } = useAlert();
  const { confirm } = useModal();

  const [itemCount, setItemCount] = useState(1);

  useEffect(() => {
    if (count) setItemCount(count);
  }, [count]);

  /** Cambiar la cantidad la guarda directamente: no hace falta confirmar. */
  const changeCount = async (next: number) => {
    if (next < 1) return;

    if (item.product.quantity < next) {
      setAlert("No hay suficiente inventario", "red");
      return;
    }

    setItemCount(next);
    await updateItem(item, next);
    setRender(!render);
  };

  const askRemove = async () => {
    await confirm({
      title: "Quitar del carrito",
      subtitle: "Puedes volver a añadirlo cuando quieras",
      message: (
        <>
          Se quitará <strong className="text-ink">{item.product.name}</strong> de
          tu carrito.
        </>
      ),
      confirmLabel: "Sí, quitar",
      onConfirm: async () => {
        await removeItem(item);
        setRender(!render);
      },
    });
  };

  const available = item.product.quantity > 0;

  return (
    <div className="flex gap-4 p-4 sm:gap-5 sm:p-5">
      <Link
        href={`/product/${item.product.id}`}
        className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-ctl bg-surface sm:h-28 sm:w-28"
      >
        {productImage(item.product.name, mediaUrl(item.product.get_thumbnail)) ? (
          <img
            src={productImage(item.product.name, mediaUrl(item.product.get_thumbnail))}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <IconPhoto className="h-7 w-7 text-line-strong" />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/product/${item.product.id}`}
              className="font-display text-[14.5px] font-semibold text-ink hover:text-brand-700"
            >
              {item.product.name}
            </Link>
            <p className="mt-1 font-display text-[15px] font-bold text-ink">
              {formatMoney(item.product.price)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void askRemove()}
            aria-label={`Quitar ${item.product.name} del carrito`}
            className="btn-icon-danger shrink-0"
          >
            <IconTrash className="h-[15px] w-[15px]" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 items-center overflow-hidden rounded-ctl border border-line">
            <button
              type="button"
              onClick={() => void changeCount(itemCount - 1)}
              aria-label="Quitar una unidad"
              className="h-full w-9 text-body transition-colors hover:bg-surface"
            >
              –
            </button>
            <span className="w-9 text-center font-display text-sm font-bold text-ink">
              {itemCount}
            </span>
            <button
              type="button"
              onClick={() => void changeCount(itemCount + 1)}
              aria-label="Añadir una unidad"
              className="h-full w-9 text-body transition-colors hover:bg-surface"
            >
              +
            </button>
          </div>

          <span
            className={`flex items-center gap-1.5 text-[12.5px] ${
              available ? "text-brand-700" : "text-muted"
            }`}
          >
            {available ? (
              <IconCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <IconClock className="h-4 w-4" aria-hidden="true" />
            )}
            {available ? "Disponible" : "No disponible"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
