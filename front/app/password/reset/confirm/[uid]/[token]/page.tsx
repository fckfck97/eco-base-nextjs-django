import type { Metadata } from "next";
import ResetPasswordConfirm from "./ResetPasswordConfirmView";

export const metadata: Metadata = {
  title: "Nueva contraseña",
  description: "Define una nueva contraseña para tu cuenta.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ResetPasswordConfirm />;
}
