import type { Metadata } from "next";
import ShippingView from "./ShippingView";

export const metadata: Metadata = {
  title: "Envíos",
  description: "Administra las opciones y tiempos de envío.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ShippingView />;
}
