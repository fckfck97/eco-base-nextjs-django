"use client";

/** Alta y edición de opciones de envío dentro del modal global. */

import { useState } from "react";
import axios from "axios";
import { useAlert } from "@/context/AlertContext";
import * as shippingApi from "@/lib/api/shipping";
import type { Shipping } from "@/lib/types";
import ModalFormShell from "./ModalFormShell";

type Field = "name" | "price" | "time_to_delivery";

interface Props {
  shipping?: Shipping | null;
  onSaved: () => void;
  onCancel: () => void;
}

export default function ShippingOptionForm({
  shipping,
  onSaved,
  onCancel,
}: Props) {
  const { setAlert } = useAlert();
  const [values, setValues] = useState({
    name: shipping?.name ?? "",
    price: shipping?.price ?? "",
    time_to_delivery: shipping?.time_to_delivery ?? "",
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = (field: Field, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validate = () => {
    const next: Partial<Record<Field, string>> = {};

    if (!values.name) next.name = "El nombre es obligatorio.";
    else if (values.name.length > 255) next.name = "Máximo 255 caracteres.";

    if (!values.price) next.price = "El precio es obligatorio.";
    else if (!/^\d+(\.\d{1,2})?$/.test(values.price) || parseFloat(values.price) <= 0)
      next.price = "Número positivo con hasta dos decimales.";

    if (!values.time_to_delivery)
      next.time_to_delivery = "El tiempo de entrega es obligatorio.";
    else if (values.time_to_delivery.length > 255)
      next.time_to_delivery = "Máximo 255 caracteres.";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (shipping) {
        await shippingApi.updateShipping(shipping.id, values);
        setAlert("Opción de envío actualizada", "green");
      } else {
        await shippingApi.createShipping(values);
        setAlert("Opción de envío creada", "green");
      }
      onSaved();
    } catch (err) {
      // El backend detalla el error de precio en `data.price`.
      const detail =
        axios.isAxiosError<{ price?: string[] }>(err) &&
        err.response?.status === 400 &&
        err.response.data.price?.[0];

      setAlert(
        detail || (err instanceof Error ? err.message : "No se pudo guardar el envío"),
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
      submitLabel={shipping ? "Guardar cambios" : "Crear opción"}
      onCancel={onCancel}
    >
      <label className="field">
        <span className="label">Nombre</span>
        <input
          className={`input ${errors.name ? "input-error" : ""}`}
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="Estándar"
        />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span className="label">Tiempo de entrega</span>
          <input
            className={`input ${errors.time_to_delivery ? "input-error" : ""}`}
            value={values.time_to_delivery}
            onChange={(e) => set("time_to_delivery", e.target.value)}
            placeholder="3 a 5 días hábiles"
          />
          {errors.time_to_delivery && (
            <span className="field-error">{errors.time_to_delivery}</span>
          )}
        </label>

        <label className="field">
          <span className="label">Precio</span>
          <input
            inputMode="decimal"
            className={`input ${errors.price ? "input-error" : ""}`}
            value={values.price}
            onChange={(e) => set("price", e.target.value)}
            placeholder="5.00"
          />
          {errors.price && <span className="field-error">{errors.price}</span>}
        </label>
      </div>
    </ModalFormShell>
  );
}
