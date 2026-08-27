import { storeConfig } from "@/store.config";

export function formatMoney(value: number | string): string {
  const amount = Number(value);
  return `${storeConfig.commerce.currencySymbol}${Number.isFinite(amount) ? amount.toFixed(2) : "0.00"}`;
}
