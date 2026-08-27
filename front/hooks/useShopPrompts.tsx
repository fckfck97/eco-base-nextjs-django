"use client";

/**
 * Avisos compartidos por ficha, cards y favoritos. Agregar al carrito confirma
 * con un toast y nunca interrumpe la compra con navegación o modal.
 */

import { IconHeart, IconLock } from "@tabler/icons-react";
import { useAlert } from "@/context/AlertContext";
import { useModal } from "@/context/ModalContext";
import { useNavigate } from "@/lib/router";

export function useShopPrompts() {
  const { confirm } = useModal();
  const { setAlert } = useAlert();
  const navigate = useNavigate();

  /** Confirmación no bloqueante; el carrito sigue disponible en el Navbar. */
  const promptCartAdded = async (productName: string) => {
    setAlert(`${productName} se agregó al carrito`, "green");
  };

  /** "Se agregó a favoritos. ¿Quieres verlos?" */
  const promptWishlistAdded = async (productName: string) => {
    const go = await confirm({
      title: "Guardado en favoritos",
      subtitle: productName,
      tone: "default",
      icon: <IconHeart className="h-[18px] w-[18px]" />,
      message: (
        <>
          <strong className="text-ink">{productName}</strong> quedó en tu lista
          de favoritos. Los tienes todos al final del carrito.
        </>
      ),
      confirmLabel: "Ver favoritos",
      cancelLabel: "Seguir comprando",
    });

    if (go) navigate("/cart");
  };

  /** Favoritos exige sesión: se ofrece ir al login. */
  const promptLoginForWishlist = async () => {
    const go = await confirm({
      title: "Inicia sesión para guardar favoritos",
      tone: "default",
      icon: <IconLock className="h-[18px] w-[18px]" />,
      message:
        "Para agregar a tus favoritos debes iniciar sesión. Tu carrito se conserva y se une a tu cuenta al entrar.",
      confirmLabel: "Ir a iniciar sesión",
      cancelLabel: "Ahora no",
    });

    if (go) navigate("/login");
    return go;
  };

  return { promptCartAdded, promptWishlistAdded, promptLoginForWishlist };
}
