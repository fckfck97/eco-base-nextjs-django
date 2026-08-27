"use client";

import { IconTicket, IconTruck } from "@tabler/icons-react";
import type { Country } from "@/helpers/fixedCountries";
import type { Coupon, Shipping, User } from "@/lib/types";

/** Campos del formulario de envío que mantiene la página de checkout. */
export interface ShippingFormData {
  full_name: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  state_province_region: string;
  postal_zip_code: string;
  country_region: string;
  telephone_number: string;
  coupon_name: string;
  /** Vacío mientras no se elige opción de envío. */
  shipping_id: string | number;
}

interface Props {
  formData: ShippingFormData;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  buy: (e: React.FormEvent<HTMLFormElement>) => void;
  user: User;
  countries: Country[];
  shipping: Shipping[];
  /** Bloque de confirmación del pedido que pinta la página tras enviar el formulario. */
  renderPaymentInfo: () => React.ReactNode;
  apply_coupon: (e: React.FormEvent<HTMLFormElement>) => void;
  coupon: Coupon | null;
  /** Importes tal y como los devuelve el backend (cadenas decimales). */
  total_amount: string;
  total_after_coupon: string;
  total_compare_amount: string;
  estimated_tax: string;
  shipping_cost: string;
  formSubmitted: boolean;
}

/** Campos de dirección: `span` marca los que ocupan la fila completa. */
const ADDRESS_FIELDS: {
  name: keyof ShippingFormData;
  label: string;
  span?: boolean;
}[] = [
  { name: "full_name", label: "Nombre completo", span: true },
  { name: "address_line_1", label: "Dirección", span: true },
  { name: "address_line_2", label: "Apartamento, piso (opcional)", span: true },
  { name: "city", label: "Ciudad" },
  { name: "state_province_region", label: "Departamento / provincia" },
  { name: "postal_zip_code", label: "Código postal" },
  { name: "telephone_number", label: "Teléfono" },
];

const ShippingForm = ({
  formData,
  onChange,
  buy,
  user,
  countries,
  shipping,
  renderPaymentInfo,
  apply_coupon,
  coupon,
  total_amount,
  total_after_coupon,
  total_compare_amount,
  estimated_tax,
  shipping_cost,
  formSubmitted,
}: Props) => {
  const { country_region, coupon_name, shipping_id } = formData;
  const shippingChosen = shipping_id !== "" && shipping_id !== 0;

  return (
    <div className="lg:col-span-5">
      <form onSubmit={buy} className="flex flex-col gap-5">
        <section className="card p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-[0.5rem] bg-brand-50 text-[12px] font-bold text-brand-700">
              1
            </span>
            <h2 className="text-base font-bold text-ink">Datos de envío</h2>
          </div>

          <p className="mb-4 text-[12.5px] text-muted">
            Enviamos a nombre de {user?.first_name} {user?.last_name}.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            {ADDRESS_FIELDS.map((field) => (
              <label
                key={field.name}
                className={`field ${field.span ? "sm:col-span-2" : ""}`}
              >
                <span className="label">{field.label}</span>
                <input
                  name={field.name}
                  value={String(formData[field.name] ?? "")}
                  onChange={onChange}
                  className="input"
                  required={field.name !== "address_line_2"}
                />
              </label>
            ))}

            <label className="field sm:col-span-2">
              <span className="label">País</span>
              <select
                name="country_region"
                value={country_region}
                onChange={onChange}
                className="input"
                required
              >
                {countries.map((country) => (
                  <option key={country.name} value={country.name}>
                    {country.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="card p-5">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-[0.5rem] bg-brand-50 text-[12px] font-bold text-brand-700">
              2
            </span>
            <h2 className="text-base font-bold text-ink">Método de envío</h2>
          </div>

          {shipping.length === 0 ? (
            <p className="text-[13px] text-muted">
              No hay opciones de envío configuradas todavía.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {shipping.map((option) => {
                const active = String(shipping_id) === String(option.id);
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-center gap-3.5 rounded-card border p-3.5 transition-colors ${
                      active ? "border-brand-500 bg-[#FAFCF5]" : "border-line hover:bg-surface"
                    }`}
                  >
                    <input
                      onChange={onChange}
                      value={option.id}
                      name="shipping_id"
                      type="radio"
                      required
                      checked={active}
                      className="h-[18px] w-[18px] border-line-strong text-brand-500 focus:ring-brand-500/30"
                    />
                    <span className="flex flex-1 flex-col">
                      <span className="font-display text-sm font-semibold text-ink">
                        {option.name}
                      </span>
                      <span className="text-[12.5px] text-muted">
                        {option.time_to_delivery}
                      </span>
                    </span>
                    <span className="font-display text-[15px] font-bold text-ink">
                      ${parseFloat(option.price).toFixed(2)}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </section>

        {!formSubmitted && (
          <button type="submit" className="btn-primary btn-lg w-full">
            Continuar
          </button>
        )}
      </form>

      <section className="card mt-5 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-base font-bold text-ink">Tu pedido</h2>
          <IconTruck className="h-[18px] w-[18px] text-muted" />
        </div>

        <form onSubmit={apply_coupon} className="flex gap-2.5 border-b border-line px-5 py-4">
          <input
            name="coupon_name"
            type="text"
            onChange={onChange}
            value={coupon_name}
            className="input flex-1"
            placeholder="Código de cupón"
          />
          <button type="submit" className="btn-ghost gap-2">
            <IconTicket className="h-[17px] w-[17px]" aria-hidden="true" />
            Aplicar
          </button>
        </form>

        {coupon && (
          <p className="border-b border-line bg-brand-50 px-5 py-2.5 text-[13px] font-semibold text-brand-700">
            Cupón {coupon.name} aplicado
          </p>
        )}

        <dl className="flex flex-col gap-2.5 px-5 py-4">
          <div className="flex justify-between">
            <dt className="text-[13.5px] text-body">Subtotal</dt>
            <dd className="text-[13.5px] font-semibold text-ink">
              ${total_compare_amount}
            </dd>
          </div>

          {coupon && (
            <div className="flex justify-between">
              <dt className="text-[13.5px] text-brand-700">Con cupón</dt>
              <dd className="text-[13.5px] font-semibold text-brand-700">
                ${total_after_coupon}
              </dd>
            </div>
          )}

          <div className="flex justify-between">
            <dt className="text-[13.5px] text-body">IVA estimado</dt>
            <dd className="text-[13.5px] font-semibold text-ink">${estimated_tax}</dd>
          </div>

          <div className="flex justify-between">
            <dt className="text-[13.5px] text-body">Envío</dt>
            <dd className="text-[13.5px] font-semibold text-ink">
              {shippingChosen ? (
                `$${shipping_cost}`
              ) : (
                <span className="text-danger">Elige una opción</span>
              )}
            </dd>
          </div>

          <div className="mt-1 flex items-baseline justify-between border-t border-line pt-4">
            <dt className="font-display text-base font-bold text-ink">Total</dt>
            <dd className="font-display text-2xl font-extrabold text-ink">
              ${total_amount}
            </dd>
          </div>
        </dl>

        {formSubmitted && <div className="px-5 pb-5">{renderPaymentInfo()}</div>}
      </section>
    </div>
  );
};

export default ShippingForm;
