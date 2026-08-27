import type { Metadata } from "next";
import { Suspense } from "react";
import Google from "./GoogleView";

export const metadata: Metadata = {
  title: "Acceso con Google",
  description: "Procesando el inicio de sesión con Google.",
  robots: { index: false, follow: false },
};

export default function Page() {
  // `useSearchParams` obliga a un límite de Suspense en el App Router.
  return (
    <Suspense fallback={null}>
      <Google />
    </Suspense>
  );
}
