"use client";

import Link from "next/link";
import { IconCheck, IconClock, IconPhoto, IconTrash } from "@tabler/icons-react";
import { useCart } from "@/context/CartContext";
import { useModal } from "@/context/ModalContext";
import { useWishlist } from "@/context/WishlistContext";
import { useShopPrompts } from "@/hooks/useShopPrompts";
import { mediaUrl } from "@/lib/http";
import { productImage } from "@/lib/productAssets";
import { formatMoney } from "@/lib/format";
import type { WishlistItem as WishlistItemType } from "@/lib/types";

interface Props {
  item: WishlistItemType;
  count?: number;
  /** Bandera del contenedor: se invierte para forzar la recarga de la lista. */
  render: boolean;
  setRender: (render: boolean) => void;
}

const WishlistItem = ({ item, render, setRender }: Props) => {
  const { addItem } = useCart();
  const { removeItem: removeWishlistItem } = useWishlist();
  const { confirm } = useModal();
  const { promptCartAdded } = useShopPrompts();

  const moveToCart = async () => {
    await addItem(item.product);
    setRender(!render);
    await promptCartAdded(item.product.name);
  };

  const askRemove = async () => {
    await confirm({
      title: "Quitar de favoritos",
      message: (
        <>
          Se quitará <strong className="text-ink">{item.product.name}</strong> de
          tu lista de favoritos.
        </>
      ),
      confirmLabel: "Sí, quitar",
      onConfirm: async () => {
        await removeWishlistItem(item.product.id);
        setRender(!render);
      },
    });
  };

  const available = item.product.quantity > 0;

  return (
    <div className="flex gap-4 p-4 sm:gap-5 sm:p-5">
      <Link
        href={`/product/${item.product.id}`}
        className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-ctl bg-surface"
      >
        {productImage(item.product.name, mediaUrl(item.product.get_thumbnail)) ? (
          <img
            src={productImage(item.product.name, mediaUrl(item.product.get_thumbnail))}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <IconPhoto className="h-6 w-6 text-line-strong" />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Link
          href={`/product/${item.product.id}`}
          className="font-display text-[14.5px] font-semibold text-ink hover:text-brand-700"
        >
          {item.product.name}
        </Link>
        <p className="font-display text-[15px] font-bold text-ink">
          {formatMoney(item.product.price)}
        </p>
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

      <div className="flex shrink-0 flex-col items-end gap-2">
        <button
          type="button"
          onClick={() => void askRemove()}
          aria-label={`Quitar ${item.product.name} de favoritos`}
          className="btn-icon-danger"
        >
          <IconTrash className="h-[15px] w-[15px]" />
        </button>
        {available && (
          <button type="button" onClick={() => void moveToCart()} className="btn-ghost btn-sm">
            Al carrito
          </button>
        )}
      </div>
    </div>
  );
};

export default WishlistItem;
