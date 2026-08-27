import type { Metadata } from "next";
import ProductsView from "./ProductsView";

export const metadata: Metadata = {
  title: "Productos de la tienda",
  description: "Administra los productos publicados en la tienda.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ProductsView />;
}
