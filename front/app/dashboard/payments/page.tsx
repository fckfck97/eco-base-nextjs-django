import type { Metadata } from "next";
import DashboardPayments from "./PaymentsView";

export const metadata: Metadata = {
  title: "Mis pedidos",
  description: "Historial de pedidos y pagos de tu cuenta.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <DashboardPayments />;
}
