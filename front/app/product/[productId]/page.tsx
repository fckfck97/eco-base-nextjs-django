import type { Metadata } from "next";
import ProductDetail from "./ProductDetailView";

export const metadata: Metadata = {
  title: "Producto",
  description: "Detalle del producto: precio, disponibilidad, galería y reseñas.",
  alternates: { canonical: "/product/[productId]" },
};

export default function Page() {
  return <ProductDetail />;
}
