import type { Metadata } from "next";
import DashboardProfile from "./ProfileView";

export const metadata: Metadata = {
  title: "Mi perfil",
  description: "Actualiza tus datos personales y tu dirección de envío.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <DashboardProfile />;
}
