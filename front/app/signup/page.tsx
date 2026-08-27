import type { Metadata } from "next";
import Signup from "./SignupView";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta para comprar, guardar favoritos y seguir tus pedidos.",
  alternates: { canonical: "/signup" },
};

export default function Page() {
  return <Signup />;
}
