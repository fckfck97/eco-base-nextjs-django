import type { Metadata } from "next";
import Home from "./HomeView";

export const metadata: Metadata = {
  title: { absolute: "Tienda Virtual" },
  description: "Descubre las últimas novedades y los productos más vendidos de nuestra tienda virtual.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return <Home />;
}
