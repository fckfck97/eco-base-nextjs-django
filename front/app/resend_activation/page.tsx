import type { Metadata } from "next";
import ResendActivation from "./ResendActivationView";

export const metadata: Metadata = {
  title: "Reenviar activación",
  description: "Vuelve a enviarte el correo de activación de tu cuenta.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ResendActivation />;
}
