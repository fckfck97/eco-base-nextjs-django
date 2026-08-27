import type { Metadata } from "next";
import DashboardPaymentDetail from "./PaymentDetailView";

export const metadata: Metadata = {
  title: "Detalle del pedido",
  description: "Detalle completo del pedido y su estado de envío.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <DashboardPaymentDetail />;
}
