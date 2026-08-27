/**
 * Totales y registro de la orden (`back/apps/payment/urls.py`).
 *
 * El antiguo `reset()` solo vaciaba el slice de Redux: ya no existe, ese estado
 * pasa a ser local del componente de checkout.
 */

import { api, authConfig, authReadConfig } from "../http";

/** Desglose que devuelve `get-payment-total` (importes como string). */
export interface PaymentTotal {
  original_price: string;
  total_after_coupon: string;
  total_amount: string;
  total_compare_amount: string;
  estimated_tax: string;
  shipping_cost: string;
}

/** Cuerpo de `POST /api/payment/make-payment`. */
export interface ProcessPaymentPayload {
  shipping_id: string;
  coupon_name: string;
  full_name: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  state_province_region: string;
  postal_zip_code: string;
  country_region: string;
  telephone_number: string;
}

/**
 * GET /api/payment/get-payment-total — total del carrito con envío y cupón.
 * El backend responde 200 con `{ error }` cuando falta stock: se lanza.
 */
export async function getPaymentTotal(
  shippingId: string,
  couponName: string
): Promise<PaymentTotal> {
  const res = await api.get<PaymentTotal & { error?: string }>(
    `/api/payment/get-payment-total?shipping_id=${shippingId}&coupon_name=${couponName}`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("No se pudo calcular el total del pago");
  if (res.data.error) throw new Error(res.data.error);
  return res.data;
}

/**
 * POST /api/payment/make-payment — crea la orden (sin pasarela de pago: queda
 * pendiente de cobro). Devuelve el mensaje de éxito del backend.
 */
export async function processPayment(
  payload: ProcessPaymentPayload
): Promise<string> {
  const res = await api.post<{ success?: string; error?: string }>(
    "/api/payment/make-payment",
    payload,
    authConfig()
  );

  if (res.status !== 200 || !res.data.success) {
    throw new Error(res.data.error ?? "Error al registrar la orden");
  }

  return res.data.success;
}
