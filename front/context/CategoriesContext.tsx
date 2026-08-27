"use client";

/**
 * Árbol de categorías público. Es global porque lo consume el menú del Navbar
 * en todas las páginas. Sustituye al reducer `Categories` de Redux.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import * as categoriesApi from "@/lib/api/categories";
import type { CategoryWithChildren } from "@/lib/types";

interface CategoriesValue {
  categories: CategoryWithChildren[];
  refresh: () => Promise<void>;
}

const CategoriesContext = createContext<CategoriesValue | null>(null);

export function CategoriesProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<CategoryWithChildren[]>([]);

  const refresh = useCallback(async () => {
    try {
      setCategories(await categoriesApi.getCategories());
    } catch {
      // El menú se queda con las categorías que ya tuviera.
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => ({ categories, refresh }), [categories, refresh]);

  return (
    <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>
  );
}

export function useCategories(): CategoriesValue {
  const ctx = useContext(CategoriesContext);
  if (!ctx) throw new Error("useCategories debe usarse dentro de <CategoriesProvider>");
  return ctx;
}
