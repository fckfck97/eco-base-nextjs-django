import type { Metadata } from "next";
import Activate from "./ActivateView";

export const metadata: Metadata = {
  title: "Activar cuenta",
  description: "Activa tu cuenta para empezar a comprar.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Activate />;
}
