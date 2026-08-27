"use client";

import { IconSearch } from "@tabler/icons-react";
import type { CategoryWithChildren } from "@/lib/types";

interface Props {
  categories?: CategoryWithChildren[];
  search: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

/** Buscador de la barra superior: categoría + texto en un solo control. */
const SearchBox = ({ categories, search, onChange, onSubmit }: Props) => {
  return (
    <form onSubmit={onSubmit} className="w-full" role="search">
      <div className="flex h-11 w-full items-center rounded-ctl border border-line bg-surface focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20">
        <label className="sr-only" htmlFor="search-category">
          Categoría
        </label>
        <select
          id="search-category"
          name="category_id"
          onChange={onChange}
          className="h-full shrink-0 rounded-l-ctl border-0 bg-transparent pl-3 pr-1 text-[13px] font-semibold text-body focus:outline-none focus:ring-0"
        >
          <option value={0}>Todo</option>
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <span className="h-5 w-px shrink-0 bg-line" aria-hidden="true" />

        <input
          type="search"
          name="search"
          onChange={onChange}
          value={search}
          required
          placeholder="¿Qué buscas hoy?"
          className="h-full min-w-0 flex-1 border-0 bg-transparent px-3 text-sm text-ink placeholder:text-faint focus:outline-none focus:ring-0"
        />

        <button
          type="submit"
          aria-label="Buscar"
          className="mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.5rem] bg-ink text-white transition-colors hover:bg-body"
        >
          <IconSearch className="h-[17px] w-[17px]" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
};

export default SearchBox;
