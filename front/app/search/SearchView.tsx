"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { IconAdjustmentsHorizontal, IconSearch, IconSearchOff } from "@tabler/icons-react";
import Layout from "@/hocs/Layout";
import ProductCard from "@/components/product/ProductCard";
import EmptyState from "@/components/ui/EmptyState";
import { useCategories } from "@/context/CategoriesContext";
import { useNavigate } from "@/lib/router";
import * as productsApi from "@/lib/api/products";
import type { CategoryWithChildren, Product } from "@/lib/types";

const PRICE_FILTERS = [
  { value: "all", label: "Todos los precios" },
  { value: "under20", label: "Menos de $20" },
  { value: "20to40", label: "$20 – $40" },
  { value: "over40", label: "Más de $40" },
];

const SORTS = [
  { value: "relevance", label: "Relevancia" },
  { value: "price-asc", label: "Menor precio" },
  { value: "price-desc", label: "Mayor precio" },
  { value: "rating", label: "Mejor valorados" },
];

interface FlatCategory {
  id: string;
  name: string;
  depth: number;
}

function flattenCategories(
  nodes: CategoryWithChildren[],
  depth = 0
): FlatCategory[] {
  return nodes.flatMap((node) => [
    { id: node.id, name: node.name, depth },
    ...flattenCategories(node.sub_categories ?? [], depth + 1),
  ]);
}

export default function SearchView() {
  const params = useSearchParams();
  const navigate = useNavigate();
  const { categories } = useCategories();
  const query = params.get("search")?.trim() ?? "";
  const queryCategory = params.get("category") ?? "0";

  const [term, setTerm] = useState(query);
  const [category, setCategory] = useState(queryCategory);
  const [price, setPrice] = useState("all");
  const [sort, setSort] = useState("relevance");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTerm(query);
    setCategory(queryCategory);
  }, [query, queryCategory]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    productsApi
      .getSearchProducts({ search: query, category_id: category })
      .then((data) => active && setProducts(data))
      .catch(() => active && setProducts([]))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [query, category]);

  const categoryOptions = useMemo(() => flattenCategories(categories), [categories]);

  const visible = useMemo(() => {
    const filtered = products.filter((product) => {
      const productPrice = Number(product.price);
      if (price === "under20") return productPrice < 20;
      if (price === "20to40") return productPrice >= 20 && productPrice <= 40;
      if (price === "over40") return productPrice > 40;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sort === "price-asc") return Number(a.price) - Number(b.price);
      if (sort === "price-desc") return Number(b.price) - Number(a.price);
      if (sort === "rating") {
        return Number(b.average_rating ?? 0) - Number(a.average_rating ?? 0);
      }
      return 0;
    });
  }, [products, price, sort]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextQuery = new URLSearchParams({ search: term.trim(), category });
    navigate(`/search?${nextQuery.toString()}`);
  };

  const reset = () => {
    setPrice("all");
    setSort("relevance");
    setCategory("0");
    setTerm("");
    navigate("/search?search=&category=0");
  };

  return (
    <Layout>
      <section className="border-b border-line bg-[radial-gradient(circle_at_top_left,#f0f6e8,transparent_48%),linear-gradient(180deg,#fbfcf9_0%,#fff_100%)]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <span className="eyebrow text-brand-700">Explora el catálogo</span>
          <h1 className="mt-2 max-w-2xl text-[30px] font-extrabold leading-tight text-ink sm:text-[38px]">
            {query ? `Resultados para “${query}”` : "Encuentra algo bueno para ti y para el planeta"}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Productos cotidianos elegidos por sus materiales, durabilidad y menor impacto.
          </p>

          <form
            onSubmit={submit}
            role="search"
            className="mt-7 flex max-w-3xl flex-col gap-2 rounded-[1rem] border border-line bg-white p-2 shadow-[0_12px_35px_rgba(37,50,28,0.08)] sm:flex-row"
          >
            <label className="flex h-12 min-w-0 flex-1 items-center gap-3 px-3">
              <IconSearch className="h-5 w-5 shrink-0 text-muted" />
              <span className="sr-only">Buscar productos</span>
              <input
                type="search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="¿Qué producto buscas?"
                className="h-full min-w-0 flex-1 border-0 bg-transparent text-[15px] text-ink placeholder:text-faint focus:outline-none focus:ring-0"
              />
            </label>
            <button type="submit" className="btn-primary h-12 shrink-0 sm:px-7">
              Buscar
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-end">
          <div className="flex items-center gap-2 text-sm font-bold text-ink">
            <IconAdjustmentsHorizontal className="h-[18px] w-[18px]" />
            Afinar resultados
          </div>

          <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3 lg:ml-4">
            <label>
              <span className="sr-only">Categoría</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="input"
              >
                <option value="0">Todas las categorías</option>
                {categoryOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {`${"— ".repeat(option.depth)}${option.name}`}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="sr-only">Precio</span>
              <select value={price} onChange={(event) => setPrice(event.target.value)} className="input">
                {PRICE_FILTERS.map((filter) => (
                  <option key={filter.value} value={filter.value}>{filter.label}</option>
                ))}
              </select>
            </label>

            <label>
              <span className="sr-only">Orden</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)} className="input">
                {SORTS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
          </div>

          <span className="text-[13px] text-muted lg:ml-auto">
            {loading ? "Buscando…" : `${visible.length} ${visible.length === 1 ? "resultado" : "resultados"}`}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 py-7 md:grid-cols-3 xl:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="aspect-[0.72] animate-pulse rounded-[1.1rem] bg-surface" />
            ))}
          </div>
        ) : visible.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 py-7 md:grid-cols-3 xl:grid-cols-4">
            {visible.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index === 0}
              />
            ))}
          </div>
        ) : (
          <div className="py-10">
            <EmptyState
              icon={<IconSearchOff className="h-10 w-10" />}
              title="No encontramos coincidencias"
              description="Prueba otro término, una categoría diferente o amplía el rango de precio."
              action={<button type="button" onClick={reset} className="btn-primary">Ver todo el catálogo</button>}
            />
          </div>
        )}
      </div>
    </Layout>
  );
}
