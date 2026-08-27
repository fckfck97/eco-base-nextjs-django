"use client";

/** Alta y edición de categorías dentro del modal global. */

import { useEffect, useState } from "react";
import { useAlert } from "@/context/AlertContext";
import * as categoriesApi from "@/lib/api/categories";
import type { Category } from "@/lib/types";
import ModalFormShell from "./ModalFormShell";

interface Props {
  category?: Category | null;
  onSaved: () => void;
  onCancel: () => void;
}

export default function CategoryForm({ category, onSaved, onCancel }: Props) {
  const { setAlert } = useAlert();
  const [name, setName] = useState(category?.name ?? "");
  const [parent, setParent] = useState(category?.parent ?? "");
  const [mainCategories, setMainCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setMainCategories(await categoriesApi.getMainCategories());
      } catch {
        // Sin principales, el desplegable solo ofrece "categoría raíz".
      }
    };

    void load();
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }
    if (name.trim().length < 3) {
      setError("El nombre debe tener al menos 3 caracteres.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = { name: name.trim(), parent: parent || null };
      if (category) {
        await categoriesApi.updateCategory(category.id, payload);
        setAlert("Categoría actualizada", "green");
      } else {
        await categoriesApi.createCategory(payload);
        setAlert("Categoría creada", "green");
      }
      onSaved();
    } catch (err) {
      setAlert(
        err instanceof Error ? err.message : "No se pudo guardar la categoría",
        "red"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalFormShell
      onSubmit={onSubmit}
      submitting={submitting}
      submitLabel={category ? "Guardar cambios" : "Crear categoría"}
      onCancel={onCancel}
    >
      <label className="field">
        <span className="label">Nombre</span>
        <input
          className={`input ${error ? "input-error" : ""}`}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          placeholder="Cocina Ecológica"
        />
        {error && <span className="field-error">{error}</span>}
      </label>

      <label className="field">
        <span className="label">Categoría principal</span>
        <select
          className="input"
          value={parent ?? ""}
          onChange={(e) => setParent(e.target.value)}
        >
          <option value="">Sin categoría principal (raíz)</option>
          {mainCategories
            .filter((c) => c.id !== category?.id)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
        </select>
        <span className="text-[12.5px] text-muted">
          Una categoría raíz aparece en el menú principal de la tienda.
        </span>
      </label>
    </ModalFormShell>
  );
}
