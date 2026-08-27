import type { Metadata } from "next";
import Cart from "./CartView";

export const metadata: Metadata = {
  title: "Carrito",
  description: "Revisa los productos de tu carrito de compras antes de finalizar tu pedido.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Cart />;
}
