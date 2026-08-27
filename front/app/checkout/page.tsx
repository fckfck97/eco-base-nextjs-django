import type { Metadata } from "next";
import Checkout from "./CheckoutView";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Completa tus datos de envío y realiza el pago de forma segura.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Checkout />;
}
