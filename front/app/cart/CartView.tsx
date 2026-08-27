"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconHeart, IconShoppingCart } from "@tabler/icons-react";
import Layout from "@/hocs/Layout";
import CartItem from "@/components/cart/CartItem";
import WishlistItem from "@/components/cart/WishlistItem";
import EmptyState from "@/components/ui/EmptyState";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatMoney } from "@/lib/format";

const Cart = () => {
  const { isAuthenticated } = useAuth();
  const { items, amount, compareAmount, totalItems, refresh } = useCart();
  const { items: wishlistItems } = useWishlist();
  const [render, setRender] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Sustituye a get_items + get_total + get_item_total: el contexto recalcula
    // los tres valores de una sola pasada.
    void refresh();
  }, [render, refresh]);

  /** El botón depende de si hay artículos y de si hay sesión iniciada. */
  const checkoutButton = () => {
    if (totalItems < 1) {
      return (
        <Link href="/shop" className="btn-primary btn-lg w-full">
          Ver el catálogo
        </Link>
      );
    }
    if (!isAuthenticated) {
      return (
        <Link href="/login" className="btn-primary btn-lg w-full">
          Inicia sesión para continuar
        </Link>
      );
    }
    return (
      <Link href="/checkout" className="btn-primary btn-lg w-full">
        Continuar al checkout
      </Link>
    );
  };

  const savings = compareAmount - amount;

  return (
    <Layout>
      <div className="section-shell py-10 lg:py-14">
        <span className="eyebrow text-brand-700">Tu selección</span>
        <h1 className="mt-2 text-[32px] font-extrabold text-ink sm:text-[38px]">
          Tu carrito{totalItems > 0 && ` (${totalItems})`}
        </h1>
        <p className="mt-2 text-[13.5px] text-muted">Revisa tus productos antes de continuar con la compra.</p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
          <section aria-labelledby="cart-heading">
            <h2 id="cart-heading" className="sr-only">
              Artículos en tu carrito
            </h2>

            {items && items.length > 0 ? (
              <ul className="divide-y divide-line overflow-hidden rounded-[1.1rem] border border-line bg-white shadow-[0_8px_30px_rgba(30,43,23,0.05)]">
                {items.map((item, index) => (
                  <li key={index}>
                    <CartItem
                      item={item}
                      count={item.count}
                      render={render}
                      setRender={setRender}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<IconShoppingCart className="h-10 w-10" />}
                title="Tu carrito está vacío"
                description="Empieza por lo más pedido: cepillos de bambú y café de origen."
                action={
                  <Link href="/shop" className="btn-primary">
                    Ver catálogo
                  </Link>
                }
              />
            )}
          </section>

          <section
            aria-labelledby="summary-heading"
            className="glass overflow-hidden rounded-[1.1rem] lg:sticky lg:top-28"
          >
            <div className="border-b border-line px-5 py-4">
              <h2 id="summary-heading" className="text-base font-bold text-ink">
                Resumen del pedido
              </h2>
            </div>

            <dl className="flex flex-col gap-3 px-5 py-5">
              <div className="flex items-center justify-between">
                <dt className="text-[13.5px] text-body">Subtotal</dt>
                <dd className="text-[13.5px] font-semibold text-ink">
                  {formatMoney(compareAmount)}
                </dd>
              </div>

              {savings > 0 && (
                <div className="flex items-center justify-between">
                  <dt className="text-[13.5px] text-brand-700">Descuentos</dt>
                  <dd className="text-[13.5px] font-semibold text-brand-700">
                    -{formatMoney(savings)}
                  </dd>
                </div>
              )}

              <p className="rounded-ctl bg-surface px-3.5 py-3 text-xs leading-relaxed text-muted">
                El envío y los impuestos se calculan en el checkout según la
                dirección de entrega.
              </p>

              <div className="mt-1 flex items-baseline justify-between border-t border-line pt-4">
                <dt className="font-display text-base font-bold text-ink">
                  Total estimado
                </dt>
                <dd className="font-display text-2xl font-extrabold text-ink">
                  {formatMoney(amount)}
                </dd>
              </div>
            </dl>

            <div className="px-5 pb-5">{checkoutButton()}</div>
          </section>
        </div>

        {wishlistItems && wishlistItems.length > 0 && (
          <section className="mt-14 border-t border-line pt-10">
            <div className="mb-5 flex items-center gap-2.5">
              <IconHeart className="h-5 w-5 text-danger" />
              <h2 className="text-xl font-extrabold text-ink">Tus favoritos</h2>
            </div>
            <ul className="divide-y divide-line overflow-hidden rounded-card border border-line">
              {wishlistItems.map((item, index) => (
                <li key={index}>
                  <WishlistItem item={item} render={render} setRender={setRender} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Layout>
  );
};

export default Cart;
