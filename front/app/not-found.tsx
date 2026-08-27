import type { Metadata } from "next";
import Error404 from "./NotFoundView";

export const metadata: Metadata = {
  title: "Página no encontrada",
  description: "La página que buscas no existe o fue movida.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <Error404 />;
}
