import type { BuyerRole, ProductAudience, VariantAudience } from "@imerbela/db";

/**
 * Which products and variants a buyer may see. Everything that lists, prices or sells
 * goes through these two rules, so dealer prices can never reach a customer's page or cart.
 */
export const variantAudienceFor = (buyer: BuyerRole): VariantAudience => (buyer === "DEALER" ? "DEALER" : "CUSTOMER");

export const productAudiencesFor = (buyer: BuyerRole): ProductAudience[] => (buyer === "DEALER" ? ["DEALER_ONLY", "BOTH"] : ["CUSTOMER_ONLY", "BOTH"]);

export function canBuy(v: { audience: VariantAudience; isSellable: boolean; product: { audience: ProductAudience; status: string } }, buyer: BuyerRole): boolean {
  return v.isSellable && v.product.status === "ACTIVE" && v.audience === variantAudienceFor(buyer) && productAudiencesFor(buyer).includes(v.product.audience);
}
