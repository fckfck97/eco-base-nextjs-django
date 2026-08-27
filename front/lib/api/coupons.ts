/**
 * Cupones de descuento (`back/apps/coupons/urls.py`).
 */

import { api, authReadConfig } from "../http";
import type { Coupon } from "../types";

/**
 * GET /api/coupons/check-coupon?coupon_name=:name — valida un cupón.
 * Si no existe el backend responde 404 y axios rechaza la promesa.
 */
export async function checkCoupon(couponName: string): Promise<Coupon> {
  const res = await api.get<{ coupon: Coupon }>(
    `/api/coupons/check-coupon?coupon_name=${couponName}`,
    authReadConfig()
  );

  if (res.status !== 200) throw new Error("Este cupón no existe");
  return res.data.coupon;
}
