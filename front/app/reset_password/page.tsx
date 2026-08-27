import type { Metadata } from "next";
import ResetPassword from "./ResetPasswordView";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  description: "Solicita el enlace para restablecer la contraseña de tu cuenta.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ResetPassword />;
}
