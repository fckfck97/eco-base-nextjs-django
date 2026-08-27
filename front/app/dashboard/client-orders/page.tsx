import type { Metadata } from "next";
import DashboardUserOrder from "./ClientOrdersView";

export const metadata: Metadata = {
  title: "Pedidos de clientes",
  description: "Consulta y gestiona los pedidos recibidos en la tienda.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <DashboardUserOrder />;
}
