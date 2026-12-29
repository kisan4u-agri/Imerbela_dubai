import type { BuyerRole } from "@imerbela/db";
import type { StoreSettings } from "./settings";

export function freeShippingFrom(buyer: BuyerRole, s: StoreSettings): number {
  return buyer === "DEALER" ? s.shipping.dealerFreeAbove : s.shipping.freeAbove;
}

export function shippingFee(subtotal: number, buyer: BuyerRole, s: StoreSettings): number {
  if (subtotal <= 0 || subtotal >= freeShippingFrom(buyer, s)) return 0;
  return buyer === "DEALER" ? s.shipping.dealerFee : s.shipping.fee;
}

/** VAT already contained in VAT-inclusive prices. */
export const vatInside = (gross: number, rate: number) => Math.round((gross * rate) / (100 + rate));

export function vatTotal(lines: { amount: number; vatRate: number }[], shipping: number, s: StoreSettings): number {
  return lines.reduce((t, l) => t + vatInside(l.amount, l.vatRate), 0) + vatInside(shipping, s.vat.rate);
}
