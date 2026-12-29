/** Money is integer fils everywhere. AED 35.00 = 3500. */
export function formatPrice(fils: number): string {
  return `AED ${(fils / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const toFils = (aed: string | number): number => Math.round(Number(aed) * 100);

export const toAed = (fils: number | null | undefined): string => (fils == null ? "" : (fils / 100).toFixed(2));

/** 1001 + "D" -> "#1001D". */
export function formatOrderNumber(order: { orderNumber: number; orderPrefix?: string | null }): string {
  return `#${order.orderNumber}${order.orderPrefix ?? ""}`;
}

export function discountPercent(price: number, compareAt: number | null | undefined): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}
