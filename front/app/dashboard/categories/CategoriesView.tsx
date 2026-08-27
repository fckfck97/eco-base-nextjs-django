"use client";

/** Listado de categorías del panel; altas, ediciones y borrados en el modal global. */

import { useCallback, useEffect, useState } from "react";
import { Navigate } from "@/lib/router";
import { IconCategory, IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import SideNav from "@/components/dashboard/Sidebar";
import CategoryForm from "@/components/dashboard/forms/CategoryForm";
import SetPagination from "@/components/pagination/SetPagination";
import EmptyState from "@/components/ui/EmptyState";
import { useAlert } from "@/context/AlertContext";
import { useAuth } from "@/context/AuthContext";
import { useModal } from "@/context/ModalContext";
import * as categoriesApi from "@/lib/api/categories";
import type { Category } from "@/lib/types";

export default function CategoriesView() {
  const { isAuthenticated } = useAuth();
  const { setAlert } = useAlert();
  const { openModal, confirm } = useModal();

  const [categories, setCategories] = useState<Category[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadList = useCallback(async () => {
    try {
      const data = await categoriesApi.getCategoriesList();
      setCategories(data.results);
      setCount(data.count);
    } catch {
      // Sin listado la tabla se queda vacía.
    } finally {
      setLoading(false);
    }
  }, []);

  /** `SetPagination` llama a esta función al cambiar de página. */
  const loadPage = async (page: number) => {
    try {
      const data = await categoriesApi.getCategoriesListPage(page);
      setCategories(data.results);
      setCount(data.count);
    } catch {
      // Se conserva la página que ya estaba en pantalla.
    }
  };

  useEffect(() => {
    if (isAuthenticated) void loadList();
  }, [isAuthenticated, loadList]);

  const openForm = (category?: Category) => {
    openModal({
      title: category ? "Editar categoría" : "Nueva categoría",
      subtitle: category
        ? "Cambia el nombre o muévela de categoría principal"
        : "Las categorías raíz aparecen en el menú de la tienda",
      icon: category ? (
        <IconPencil className="h-[18px] w-[18px]" />
      ) : (
        <IconPlus className="h-[18px] w-[18px]" />
      ),
      render: (close) => (
        <CategoryForm
          category={category}
          onCancel={close}
          onSaved={() => {
            close();
            void loadList();
          }}
        />
      ),
    });
  };

  const askDelete = async (category: Category) => {
    await confirm({
      title: "Eliminar categoría",
      subtitle: "Confirma que quieres retirarla del catálogo",
      message: (
        <>
          Se eliminará <strong className="text-ink">{category.name}</strong>. Sus
          subcategorías y los productos que cuelguen de ella se eliminan también.
        </>
      ),
      onConfirm: async () => {
        setAlert(await categoriesApi.deleteCategory(category.id), "green");
        await loadList();
      },
    });
  };

  if (!isAuthenticated) return <Navigate to="/" />;

  return (
    <SideNav
      title="Categorías"
      subtitle={`${count} en total`}
      actions={
        <button type="button" className="btn-primary btn-sm" onClick={() => openForm()}>
          <IconPlus className="h-4 w-4" />
          Nueva categoría
        </button>
      }
    >
      {categories.length === 0 && !loading ? (
        <EmptyState
          icon={<IconCategory className="h-10 w-10" />}
          title="Todavía no hay categorías"
          description="Crea una categoría raíz y después cuelga sus subcategorías."
          action={
            <button type="button" className="btn-primary" onClick={() => openForm()}>
              <IconPlus className="h-4 w-4" />
              Nueva categoría
            </button>
          }
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-card border border-line">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-surface">
                  <tr className="border-b border-line">
                    <th className="th">Nombre</th>
                    <th className="th">Categoría principal</th>
                    <th className="th text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id} className="border-b border-line/70 last:border-0">
                      <td className="td">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-ctl bg-brand-50 text-brand-700">
                            <IconCategory className="h-[18px] w-[18px]" />
                          </span>
                          <span className="font-display text-[13.5px] font-semibold text-ink">
                            {category.name}
                          </span>
                        </div>
                      </td>
                      <td className="td">
                        {category.parent_name ? (
                          category.parent_name
                        ) : (
                          <span className="badge-neutral">Raíz</span>
                        )}
                      </td>
                      <td className="td">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            className="btn-icon"
                            aria-label={`Editar ${category.name}`}
                            onClick={() => openForm(category)}
                          >
                            <IconPencil className="h-[15px] w-[15px]" />
                          </button>
                          <button
                            type="button"
                            className="btn-icon-danger"
                            aria-label={`Eliminar ${category.name}`}
                            onClick={() => void askDelete(category)}
                          >
                            <IconTrash className="h-[15px] w-[15px]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <SetPagination list_page={loadPage} count={count} type="medium" />
        </>
      )}
    </SideNav>
  );
}
