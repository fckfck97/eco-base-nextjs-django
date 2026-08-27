"use client";

import { useState, useEffect } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

interface Props {
  /** Carga la página pedida; la aporta la vista que lista los datos. */
  list_page: (page: number, search_term?: string) => void;
  /** Total de resultados devuelto por el backend. */
  count: number;
  /** Tamaño de página: 5, 9 o 18 resultados. */
  type: "small" | "medium" | "large";
  search_term?: string;
}

function SetPagination({ list_page, count, type, search_term }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [listingsPerPage, setListingsPerPage] = useState(5);

  useEffect(() => {
    if (type === "small") {
      setListingsPerPage(5);
    } else if (type === "medium") {
      setListingsPerPage(9);
    } else if (type === "large") {
      setListingsPerPage(18);
    }
  }, [type]);

  const totalPages = Math.ceil(count / listingsPerPage);

  const visitPage = (page: number) => {
    setCurrentPage(page);
    list_page(page, search_term);
  };

  const previous_number = () => {
    if (currentPage > 1) {
      visitPage(currentPage - 1);
    }
  };

  const next_number = () => {
    if (currentPage < totalPages) {
      visitPage(currentPage + 1);
    }
  };

  return (
    <div className="flex items-center justify-between border-t border-line bg-white px-4 py-3 sm:px-6">
      {/* Mobile Navigation */}
      <div className="flex flex-1 justify-between sm:hidden">
        <button
          onClick={previous_number}
          disabled={currentPage === 1}
          className="relative inline-flex items-center rounded-ctl border border-line bg-white px-4 py-2 text-sm font-medium text-body hover:bg-surface disabled:opacity-50"
        >
          Anterior
        </button>
        <button
          onClick={next_number}
          disabled={currentPage === totalPages}
          className="relative inline-flex items-center rounded-ctl border border-line bg-white px-4 py-2 text-sm font-medium text-body hover:bg-surface disabled:opacity-50"
        >
          Siguiente
        </button>
      </div>

      {/* Desktop Navigation */}
      <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-body">
            Mostrando{" "}
            <span className="font-medium">
              {(currentPage - 1) * listingsPerPage + 1}
            </span>{" "}
            a{" "}
            <span className="font-medium">
              {Math.min(currentPage * listingsPerPage, count)}
            </span>{" "}
            de <span className="font-medium">{count}</span> resultados
          </p>
        </div>
        <div>
          <nav
            className="isolate inline-flex -space-x-px overflow-hidden rounded-ctl"
            aria-label="Pagination"
          >
            <button
              onClick={previous_number}
              disabled={currentPage === 1}
              className="relative inline-flex items-center rounded-l-md px-2 py-2 text-faint ring-1 ring-inset ring-line hover:bg-surface focus:z-20 focus:outline-offset-0 disabled:opacity-50"
            >
              <span className="sr-only">Anterior</span>
              <IconChevronLeft className="h-5 w-5" />
            </button>
            {[...Array(totalPages).keys()].map((page) => (
              <button
                key={page + 1}
                onClick={() => visitPage(page + 1)}
                aria-current={currentPage === page + 1 ? "page" : undefined}
                className={`relative inline-flex items-center px-4 py-2 text-sm font-medium ${
                  currentPage === page + 1
                    ? "z-10 bg-ink text-white focus:z-20"
                    : "text-ink ring-1 ring-inset ring-line hover:bg-surface focus:z-20"
                }`}
              >
                {page + 1}
              </button>
            ))}
            <button
              onClick={next_number}
              disabled={currentPage === totalPages}
              className="relative inline-flex items-center rounded-r-md px-2 py-2 text-faint ring-1 ring-inset ring-line hover:bg-surface focus:z-20 focus:outline-offset-0 disabled:opacity-50"
            >
              <span className="sr-only">Siguiente</span>
              <IconChevronRight className="h-5 w-5" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}

export default SetPagination;
