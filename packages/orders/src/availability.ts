/**
 * How many of a variant can be sold right now.
 * A combo has no stock of its own: it is limited by its scarcest component.
 */
import type { BuyerRole } from "@imerbela/db";

type StockFields = { stockQty: number; trackInventory: boolean; allowBackorder: boolean };
export type VariantWithComponents = StockFields & { comboItems?: { quantity: number; componentVariant: StockFields }[] };

export const variantStockInclude = {
  comboItems: { orderBy: { position: "asc" as const }, include: { componentVariant: { include: { product: { select: { title: true, titleAr: true, slug: true } } } } } },
};

function ownQty(v: StockFields): number {
  if (!v.trackInventory || v.allowBackorder) return Infinity;
  return Math.max(0, v.stockQty);
}

export function availableQty(v: VariantWithComponents): number {
  if (v.comboItems?.length) return Math.min(...v.comboItems.map((c) => Math.floor(ownQty(c.componentVariant) / c.quantity)));
  return ownQty(v);
}

/** Cap per line in the cart, so "unlimited" doesn't become a giant number. */
export const maxPerLine = (buyer: BuyerRole) => (buyer === "DEALER" ? 500 : 20);
export const purchasableQty = (v: VariantWithComponents, buyer: BuyerRole) => Math.min(availableQty(v), maxPerLine(buyer));
