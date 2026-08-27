"use client";

import { IconHeart, IconHeartFilled } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { useWishlist } from "@/context/WishlistContext";
import type { Product } from "@/lib/types";

interface Props {
  /**
   * Alta/baja del producto; la dispara la página del detalle. Devuelve `false`
   * cuando la acción no llegó a hacerse (por ejemplo, sin sesión iniciada), y
   * entonces el corazón no cambia de estado.
   */
  addToWishlist: () => Promise<boolean> | void;
  product: Product;
  /** Cambia cuando la página refresca la lista, para releer el estado. */
  wishlistUpdated?: boolean;
}

const WishlistHeart = ({ addToWishlist, product, wishlistUpdated }: Props) => {
  const { items } = useWishlist();
  const [isInWishlist, setIsInWishlist] = useState(false);

  useEffect(() => {
    if (items && product) {
      setIsInWishlist(
        items.some((item) => item.product.id.toString() === product.id.toString())
      );
    }
  }, [items, product, wishlistUpdated]);

  const handleWishlistClick = async () => {
    const done = await addToWishlist();
    if (done !== false) setIsInWishlist(!isInWishlist);
  };

  return (
    <button
      type="button"
      onClick={() => void handleWishlistClick()}
      aria-pressed={isInWishlist}
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-ctl border border-line bg-white text-body transition-colors hover:bg-surface"
    >
      {isInWishlist ? (
        <IconHeartFilled className="h-5 w-5 text-danger" />
      ) : (
        <IconHeart className="h-5 w-5" />
      )}
      <span className="sr-only">
        {isInWishlist ? "Quitar de favoritos" : "Añadir a favoritos"}
      </span>
    </button>
  );
};

export default WishlistHeart;
