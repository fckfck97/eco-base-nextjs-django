"use client";

import { useEffect, useMemo, useState } from "react";
import {
  IconChevronDown,
  IconFilter,
  IconSearchOff,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";
import Layout from "@/hocs/Layout";
import ProductCard from "@/components/product/ProductCard";
import EmptyState from "@/components/ui/EmptyState";
import { prices } from "@/helpers/fixedPrices";
import { useCategories } from "@/context/CategoriesContext";
import * as productsApi from "@/lib/api/products";
import type { CategoryWithChildren, Product } from "@/lib/types";

interface ShopFormData {
  category_id: string;
  price_range: string;
  sortBy: string;
  order: string;
}

const SORTS = [
  { id: "created", order: "desc", label: "Novedades" },
  { id: "price", order: "asc", label: "Precio" },
  { id: "sold", order: "desc", label: "Más vendidos" },
];

const Shop = () => {
  const { categories } = useCategories();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});

  const [formData, setFormData] = useState<ShopFormData>({
    category_id: "0",
    price_range: "Todos",
    sortBy: "created",
    order: "desc",
  });

  const { category_id, price_range, sortBy, order } = formData;

  // Las categorías las sirve el contexto global; aquí solo falta el catálogo.
  useEffect(() => {
    const load = async () => {
      try {
        setProducts(await productsApi.getProducts());
      } catch {
        // Sin catálogo la tienda se muestra vacía.
      }
    };

    void load();
    window.scrollTo(0, 0);
  }, []);

  const applyFilters = async (next: ShopFormData) => {
    try {
      setFilteredProducts(
        await productsApi.getFilteredProducts({
          category_id: next.category_id,
          price_range: next.price_range,
          sort_by: next.sortBy,
          order: next.order,
        })
      );
    } catch {
      // Si el filtrado falla se conserva el último resultado.
    }

    setFiltered(true);
    setMobileFiltersOpen(false);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await applyFilters(formData);
  };

  /** Cambiar un filtro lo aplica al momento: no hace falta pulsar "Aplicar". */
  const pick = (patch: Partial<ShopFormData>) => {
    const next = { ...formData, ...patch };
    setFormData(next);
    void applyFilters(next);
  };

  const reset = () => {
    const next: ShopFormData = {
      category_id: "0",
      price_range: "Todos",
      sortBy: "created",
      order: "desc",
    };
    setFormData(next);
    setFiltered(false);
    setFilteredProducts([]);
    setMobileFiltersOpen(false);
  };

  const visible = filtered ? filteredProducts : products;

  const activeFilters = useMemo(
    () => (category_id !== "0" ? 1 : 0) + (price_range !== "Todos" ? 1 : 0),
    [category_id, price_range]
  );

  const currentCategoryName = useMemo(() => {
    const walk = (nodes: CategoryWithChildren[]): string | null => {
      for (const node of nodes) {
        if (node.id === category_id) return node.name;
        const found = walk(node.sub_categories ?? []);
        if (found) return found;
      }
      return null;
    };
    return category_id === "0" ? null : walk(categories);
  }, [categories, category_id]);

  const renderCategories = (nodes: CategoryWithChildren[], depth = 0) =>
    nodes.map((category) => {
      const hasChildren = (category.sub_categories?.length ?? 0) > 0;
      const active = category_id === category.id;

      return (
        <div key={category.id} style={{ paddingLeft: depth ? 14 : 0 }}>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => pick({ category_id: active ? "0" : category.id })}
              className={`flex h-9 flex-1 items-center gap-2.5 rounded-ctl px-2 text-left text-[13.5px] transition-colors ${
                active ? "bg-brand-50 font-semibold text-brand-700" : "text-body hover:bg-surface"
              }`}
            >
              <span
                className={`h-[15px] w-[15px] shrink-0 rounded-[5px] border-[1.5px] ${
                  active ? "border-brand-500 bg-brand-500" : "border-line-strong bg-white"
                }`}
              />
              <span className="truncate">{category.name}</span>
            </button>

            {hasChildren && (
              <button
                type="button"
                aria-label={`Desplegar ${category.name}`}
                onClick={() =>
                  setOpenCategories((prev) => ({
                    ...prev,
                    [category.id]: !prev[category.id],
                  }))
                }
                className="flex h-8 w-8 items-center justify-center rounded-[0.5rem] text-faint hover:bg-surface"
              >
                <IconChevronDown
                  className={`h-4 w-4 transition-transform ${
                    openCategories[category.id] ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}
          </div>

          {hasChildren && openCategories[category.id] && (
            <div className="mt-0.5">
              {renderCategories(category.sub_categories, depth + 1)}
            </div>
          )}
        </div>
      );
    });

  const filtersPanel = (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <div>
        <div className="mb-2.5 flex items-baseline justify-between">
          <span className="font-display text-[13px] font-bold uppercase tracking-[0.07em] text-ink">
            Categoría
          </span>
          {activeFilters > 0 && (
            <button
              type="button"
              onClick={reset}
              className="text-xs text-muted hover:text-ink"
            >
              Limpiar
            </button>
          )}
        </div>
        <div className="flex flex-col gap-0.5">{renderCategories(categories)}</div>
      </div>

      <div className="h-px bg-line" />

      <div>
        <span className="mb-2.5 block font-display text-[13px] font-bold uppercase tracking-[0.07em] text-ink">
          Precio
        </span>
        <div className="flex flex-col gap-0.5">
          {prices.map((price) => {
            const active = price_range === price.name;
            return (
              <button
                key={price.id}
                type="button"
                onClick={() => pick({ price_range: price.name })}
                className={`flex h-9 items-center gap-2.5 rounded-ctl px-2 text-left text-[13.5px] transition-colors ${
                  active ? "bg-brand-50 font-semibold text-brand-700" : "text-body hover:bg-surface"
                }`}
              >
                <span
                  className={`h-[15px] w-[15px] shrink-0 rounded-full border-[1.5px] ${
                    active ? "border-brand-500 bg-brand-500" : "border-line-strong bg-white"
                  }`}
                />
                {price.name}
              </button>
            );
          })}
        </div>
      </div>

      <button type="submit" className="btn-ghost lg:hidden">
        Ver resultados
      </button>
    </form>
  );

  return (
    <Layout>
      <section className="relative overflow-hidden border-b border-line/70 bg-[radial-gradient(circle_at_15%_0%,rgb(var(--brand-100)/0.65),transparent_24rem)]">
        <div className="texture-noise absolute inset-0" />
        <div className="section-shell relative py-10 sm:py-12">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-brand-700">
            <IconSparkles className="h-4 w-4" /> Colección completa
          </span>
          <h1 className="mt-2 text-[32px] font-extrabold leading-tight text-ink sm:text-[40px]">
            {currentCategoryName ?? "Todo el catálogo"}
          </h1>
          <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted">
            {visible.length} {visible.length === 1 ? "producto" : "productos"}
            {price_range !== "Todos" && ` · ${price_range}`}
            {" "}seleccionados por su utilidad, materiales y durabilidad.
          </p>
        </div>
      </section>

      <div className="section-shell py-8 lg:py-10">
        <div className="flex flex-col gap-8 lg:flex-row">
          <aside className="hidden w-[232px] shrink-0 lg:sticky lg:top-28 lg:block lg:self-start">{filtersPanel}</aside>

          <main className="min-w-0 flex-1">
            <div className="mb-5 flex flex-wrap items-center gap-2.5 rounded-[0.9rem] border border-line bg-white/80 p-2.5 shadow-[0_1px_2px_rgba(16,20,16,0.035)] backdrop-blur">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="chip chip-on gap-2 lg:hidden"
              >
                <IconFilter className="h-4 w-4" />
                Filtros{activeFilters > 0 ? ` · ${activeFilters}` : ""}
              </button>

              <span className="ml-auto text-[13px] text-muted">Ordenar</span>
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => pick({ sortBy: s.id, order: s.order })}
                  className={`chip ${sortBy === s.id ? "border-brand-500 bg-brand-50 text-brand-700" : ""}`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <EmptyState
                icon={<IconSearchOff className="h-10 w-10" />}
                title="No hay productos con estos filtros"
                description="Prueba con otra categoría o amplía el rango de precio."
                action={
                  <button type="button" className="btn-primary" onClick={reset}>
                    Ver todo el catálogo
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {visible.map((product, index) => (
                  <ProductCard key={product.id} product={product} priority={index === 0} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Hoja de filtros en móvil */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink/55"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-[17px] font-bold text-ink">Filtros</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Cerrar filtros"
                className="btn-icon h-9 w-9"
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>
            {filtersPanel}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Shop;
