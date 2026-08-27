import type { Metadata } from "next";
import Shop from "./ShopView";

export const metadata: Metadata = {
  title: "Tienda",
  description: "Explora el catálogo completo y filtra por categoría y precio.",
  alternates: { canonical: "/shop" },
};

export default function Page() {
  return <Shop />;
}
