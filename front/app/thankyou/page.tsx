import type { Metadata } from "next";
import ThankYou from "./ThankYouView";

export const metadata: Metadata = {
  title: "¡Gracias por tu compra!",
  description: "Tu pedido fue registrado correctamente.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ThankYou />;
}
