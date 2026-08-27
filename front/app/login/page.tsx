import type { Metadata } from "next";
import Login from "./LoginView";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu cuenta para gestionar tus pedidos y tu perfil.",
  alternates: { canonical: "/login" },
};

export default function Page() {
  return <Login />;
}
