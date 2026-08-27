"use client";

/**
 * Capa de compatibilidad con la API de react-router-dom sobre el App Router de Next.
 * Permite conservar el estilo de navegación imperativa (`navigate('/ruta')`) y el
 * componente declarativo `<Navigate to="..." />` que usaban los contenedores.
 */

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type NavigateOptions = {
  replace?: boolean;
  /** Aceptado por compatibilidad; el App Router no expone `state` de historial. */
  state?: unknown;
};

export type NavigateFunction = (
  to: string | number,
  options?: NavigateOptions
) => void;

/** Equivalente a `useNavigate()` de react-router-dom. */
export function useNavigate(): NavigateFunction {
  const router = useRouter();

  return (to, options) => {
    // `navigate(-1)` en react-router equivale a retroceder en el historial.
    if (typeof to === "number") {
      if (to < 0) router.back();
      else router.forward();
      return;
    }

    if (options?.replace) router.replace(to);
    else router.push(to);
  };
}

export type Location = {
  pathname: string;
  search: string;
  hash: string;
  state: null;
};

/** Equivalente a `useLocation()` de react-router-dom. */
export function useLocation(): Location {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  return {
    pathname: pathname ?? "",
    search: search ? `?${search}` : "",
    hash: typeof window !== "undefined" ? window.location.hash : "",
    state: null,
  };
}

/**
 * Equivalente a `<Navigate to="..." />`. Redirige en el efecto de montaje para
 * no llamar a `router.replace` durante el render.
 */
export function Navigate({
  to,
  replace = true,
}: {
  to: string;
  replace?: boolean;
}) {
  const router = useRouter();

  useEffect(() => {
    if (replace) router.replace(to);
    else router.push(to);
  }, [to, replace, router]);

  return null;
}
