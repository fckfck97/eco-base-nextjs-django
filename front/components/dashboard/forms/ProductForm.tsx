"use client";

/**
 * Alta y edición de productos dentro del modal global. Sustituye a las páginas
 * /add-product y /edit-product/[id], que ya no existen.
 */

import { useState } from "react";
import { useAlert } from "@/context/AlertContext";
import { useCategories } from "@/context/CategoriesContext";
import * as productsApi from "@/lib/api/products";
import type { CategoryWithChildren, Product } from "@/lib/types";
import ModalFormShell from "./ModalFormShell";

type Field =
  | "name"
  | "price"
  | "compare_price"
  | "description"
  | "category"
  | "quantity";

interface Values {
  name: string;
  price: string;
  compare_price: string;
  description: string;
  category: string;
  quantity: string;
  active: boolean;
  photo: File | null;
}

interface Props {
  /** Sin producto el formulario crea uno nuevo. */
  product?: Product | null;
  /** ID de la categoría cuando el producto llega con la categoría anidada. */
  categoryId?: string;
  onSaved: () => void;
  onCancel: () => void;
}

export default function ProductForm({
  product,
  categoryId,
  onSaved,
  onCancel,
}: Props) {
  const { setAlert } = useAlert();
  const { categories } = useCategories();

  const [values, setValues] = useState<Values>({
    name: product?.name ?? "",
    price: product?.price ?? "",
    compare_price: product?.compare_price ?? "",
    description: product?.description ?? "",
    category: categoryId ?? (typeof product?.category === "string" ? product.category : ""),
    quantity: product ? String(product.quantity) : "",
    active: product?.active ?? true,
    photo: null,
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = (field: keyof Values, value: string | boolean | File | null) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const next: Partial<Record<Field, string>> = {};

    if (!values.name.trim()) next.name = "El nombre es obligatorio.";
    if (!values.price || Number.isNaN(Number(values.price)) || parseFloat(values.price) <= 0)
      next.price = "El precio debe ser un número mayor que 0.";
    if (
      !values.compare_price ||
      Number.isNaN(Number(values.compare_price)) ||
      parseFloat(values.compare_price) <= 0
    )
      next.compare_price = "El precio comparativo debe ser mayor que 0.";
    if (!values.description.trim()) next.description = "La descripción es obligatoria.";
    if (!values.category) next.category = "Elige una categoría.";
    if (!values.quantity || Number.isNaN(Number(values.quantity)) || parseInt(values.quantity, 10) < 0)
      next.quantity = "El inventario debe ser 0 o más.";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: values.name,
        description: values.description,
        price: values.price,
        compare_price: values.compare_price,
        category: values.category,
        quantity: values.quantity,
        active: values.active,
        photo: values.photo,
      };

      if (product) {
        await productsApi.updateProduct(product.id, payload);
        setAlert("Producto actualizado", "green");
      } else {
        await productsApi.createProduct(payload);
        setAlert("Producto creado", "green");
      }
      onSaved();
    } catch (err) {
      setAlert(
        err instanceof Error ? err.message : "No se pudo guardar el producto",
        "red"
      );
    } finally {
      setSubmitting(false);
    }
  };

  /** Aplana el árbol para que el desplegable muestre "Padre › Hija". */
  const options = flatten(categories);

  return (
    <ModalFormShell
      onSubmit={onSubmit}
      submitting={submitting}
      submitLabel={product ? "Guardar cambios" : "Crear producto"}
      hint="Los cambios se publican al guardar"
      onCancel={onCancel}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span className="label">Nombre</span>
          <input
            className={`input ${errors.name ? "input-error" : ""}`}
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>

        <label className="field">
          <span className="label">Categoría</span>
          <select
            className={`input ${errors.category ? "input-error" : ""}`}
            value={values.category}
            onChange={(e) => set("category", e.target.value)}
          >
            <option value="">Selecciona una categoría</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
          {errors.category && <span className="field-error">{errors.category}</span>}
        </label>
      </div>

      <label className="field">
        <span className="label">Descripción</span>
        <textarea
          rows={4}
          className={`input h-auto py-2.5 leading-relaxed ${errors.description ? "input-error" : ""}`}
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
        />
        {errors.description && (
          <span className="field-error">{errors.description}</span>
        )}
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="field">
          <span className="label">Precio</span>
          <input
            inputMode="decimal"
            className={`input ${errors.price ? "input-error" : ""}`}
            value={values.price}
            onChange={(e) => set("price", e.target.value)}
          />
          {errors.price && <span className="field-error">{errors.price}</span>}
        </label>

        <label className="field">
          <span className="label">Precio comparativo</span>
          <input
            inputMode="decimal"
            className={`input ${errors.compare_price ? "input-error" : ""}`}
            value={values.compare_price}
            onChange={(e) => set("compare_price", e.target.value)}
          />
          {errors.compare_price && (
            <span className="field-error">{errors.compare_price}</span>
          )}
        </label>

        <label className="field">
          <span className="label">Inventario</span>
          <input
            inputMode="numeric"
            className={`input ${errors.quantity ? "input-error" : ""}`}
            value={values.quantity}
            onChange={(e) => set("quantity", e.target.value)}
          />
          {errors.quantity && <span className="field-error">{errors.quantity}</span>}
        </label>
      </div>

      <div className="flex items-center justify-between rounded-ctl border border-line px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-ink">Publicado</p>
          <p className="text-[12.5px] text-muted">
            Los productos sin publicar no aparecen en la tienda.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={values.active}
          onClick={() => set("active", !values.active)}
          className={`relative h-6 w-11 rounded-full transition-colors ${
            values.active ? "bg-brand-500" : "bg-line-strong"
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
              values.active ? "left-[22px]" : "left-0.5"
            }`}
          />
        </button>
      </div>
    </ModalFormShell>
  );
}

/** Convierte el árbol de categorías en opciones planas con la ruta como etiqueta. */
function flatten(
  nodes: CategoryWithChildren[],
  prefix = ""
): { id: string; label: string }[] {
  return nodes.flatMap((node) => {
    const label = prefix ? `${prefix} › ${node.name}` : node.name;
    return [
      { id: node.id, label },
      ...flatten(node.sub_categories ?? [], label),
    ];
  });
}
