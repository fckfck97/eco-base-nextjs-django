import type { Metadata } from "next";
import { Suspense } from "react";
import Search from "./SearchView";

export const metadata: Metadata = {
  title: "Búsqueda",
  description: "Resultados de búsqueda en el catálogo de la tienda.",
  alternates: { canonical: "/search" },
};

export default function Page() {
  // La búsqueda llega por query string; `useSearchParams` exige un límite de
  // Suspense en el App Router.
  return (
    <Suspense fallback={null}>
      <Search />
    </Suspense>
  );
}
