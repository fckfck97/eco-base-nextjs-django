"use client";

/**
 * Listado de productos del panel. Antes vivía en
 * `containers/pages/client/Products/DashboardStoreProduct.tsx` y las altas y
 * ediciones eran rutas propias; ahora todo ocurre en el modal global.
 */

import { useCallback, useEffect, useState } from "react";
import { Navigate } from "@/lib/router";
import {
  IconPackage,
  IconPencil,
  IconPhoto,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react";
import SideNav from "@/components/dashboard/Sidebar";
import ProductForm from "@/components/dashboard/forms/ProductForm";
import SetPagination from "@/components/pagination/SetPagination";
import EmptyState from "@/components/ui/EmptyState";
import { useAlert } from "@/context/AlertContext";
import { useAuth } from "@/context/AuthContext";
import { useModal } from "@/context/ModalContext";
import * as productsApi from "@/lib/api/products";
import { mediaUrl } from "@/lib/http";
import { productImage } from "@/lib/productAssets";
import type { Category, Product } from "@/lib/types";

/** `ProductCategorySerializer` anida la categoría completa en el listado. */
interface ProductRow extends Omit<Product, "category"> {
  category: Category;
}

export default function ProductsView() {
  const { isAuthenticated } = useAuth();
  const { setAlert } = useAlert();
  const { openModal, confirm } = useModal();

  const [rows, setRows] = useState<ProductRow[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadList = useCallback(async () => {
    try {
      const data = await productsApi.getProductsList();
      setRows(data.results as ProductRow[]);
      setCount(data.count);
    } catch {
      // Sin listado la tabla se queda vacía.
    } finally {
      setLoading(false);
    }
  }, []);

  /** `SetPagination` llama a esta función al cambiar de página. */
  const loadPage = async (p: number) => {
    try {
      const data = await productsApi.getProductsListPage(p);
      setRows(data.results as ProductRow[]);
      setCount(data.count);
    } catch {
      // Se conserva la página que ya estaba en pantalla.
    }
  };

  useEffect(() => {
    if (isAuthenticated) void loadList();
  }, [loadList, isAuthenticated]);

  const openForm = (product?: ProductRow) => {
    openModal({
      title: product ? "Editar producto" : "Nuevo producto",
      subtitle: product
        ? "Los cambios se publican al guardar"
        : "Se añadirá al catálogo de la tienda",
      size: "lg",
      icon: product ? (
        <IconPencil className="h-[18px] w-[18px]" />
      ) : (
        <IconPlus className="h-[18px] w-[18px]" />
      ),
      render: (close) => (
        <ProductForm
          product={product}
          categoryId={product?.category.id}
          onCancel={close}
          onSaved={() => {
            close();
            void loadList();
          }}
        />
      ),
    });
  };

  const askDelete = async (product: ProductRow) => {
    await confirm({
      title: "Eliminar producto",
      subtitle: "Confirma que quieres retirarlo del catálogo",
      message: (
        <>
          Se eliminará <strong className="text-ink">{product.name}</strong> junto
          con sus imágenes. Los pedidos que ya lo incluyen conservan su historial.
        </>
      ),
      confirmLabel: "Sí, eliminar",
      onConfirm: async () => {
        setAlert(await productsApi.deleteProduct(product.id), "green");
        await loadList();
      },
    });
  };

  const showImage = (product: ProductRow) => {
    openModal({
      title: product.name,
      subtitle: "Imagen principal",
      size: "sm",
      icon: <IconPhoto className="h-[18px] w-[18px]" />,
      render: () =>
        productImage(product.name, mediaUrl(product.get_thumbnail)) ? (
          <img
            src={productImage(product.name, mediaUrl(product.get_thumbnail))}
            alt={product.name}
            className="w-full rounded-ctl"
          />
        ) : (
          <p className="text-sm text-muted">Este producto no tiene imágenes.</p>
        ),
    });
  };

  if (!isAuthenticated) return <Navigate to="/" />;

  const outOfStock = rows.filter((r) => r.quantity === 0).length;

  return (
    <SideNav
      title="Productos"
      subtitle={`${count} publicados${outOfStock ? ` · ${outOfStock} sin stock` : ""}`}
      actions={
        <button type="button" className="btn-primary btn-sm" onClick={() => openForm()}>
          <IconPlus className="h-4 w-4" />
          Nuevo producto
        </button>
      }
    >
      {rows.length === 0 && !loading ? (
        <EmptyState
          icon={<IconPackage className="h-10 w-10" />}
          title="Todavía no hay productos"
          description="Crea el primero y aparecerá en el catálogo de la tienda."
          action={
            <button type="button" className="btn-primary" onClick={() => openForm()}>
              <IconPlus className="h-4 w-4" />
              Nuevo producto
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
                    <th className="th">Producto</th>
                    <th className="th">Categoría</th>
                    <th className="th">Precio</th>
                    <th className="th">Stock</th>
                    <th className="th">Vendidos</th>
                    <th className="th">Estado</th>
                    <th className="th text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((product) => (
                    <tr key={product.id} className="border-b border-line/70 last:border-0">
                      <td className="td">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => showImage(product)}
                            aria-label={`Ver imagen de ${product.name}`}
                            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-ctl bg-surface"
                          >
                            {productImage(product.name, mediaUrl(product.get_thumbnail)) ? (
                              <img
                                src={productImage(product.name, mediaUrl(product.get_thumbnail))}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <IconPhoto className="h-5 w-5 text-faint" />
                            )}
                          </button>
                          <span className="font-display text-[13.5px] font-semibold text-ink">
                            {product.name}
                          </span>
                        </div>
                      </td>
                      <td className="td">{product.category?.name}</td>
                      <td className="td font-display font-bold text-ink">
                        ${parseFloat(product.price).toFixed(2)}
                      </td>
                      <td
                        className={`td font-semibold ${
                          product.quantity === 0
                            ? "text-danger"
                            : product.quantity < 10
                              ? "text-warn"
                              : "text-ink"
                        }`}
                      >
                        {product.quantity}
                      </td>
                      <td className="td">{product.sold}</td>
                      <td className="td">
                        <span className={product.active ? "badge-ok" : "badge-neutral"}>
                          {product.active ? "Publicado" : "Borrador"}
                        </span>
                      </td>
                      <td className="td">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            className="btn-icon"
                            aria-label={`Editar ${product.name}`}
                            onClick={() => openForm(product)}
                          >
                            <IconPencil className="h-[15px] w-[15px]" />
                          </button>
                          <button
                            type="button"
                            className="btn-icon-danger"
                            aria-label={`Eliminar ${product.name}`}
                            onClick={() => void askDelete(product)}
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
