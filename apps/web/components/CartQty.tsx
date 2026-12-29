"use client";

import { useTransition } from "react";
import { updateCartItemAction } from "@/lib/actions/cart";
import { useI18n } from "./I18n";

export function CartQty({ variantId, quantity, min, max }: { variantId: number; quantity: number; min: number; max: number }) {
  const { t } = useI18n();
  const [pending, start] = useTransition();
  const set = (q: number) => {
    const f = new FormData();
    f.set("variantId", String(variantId));
    f.set("quantity", String(q));
    start(() => updateCartItemAction(f));
  };
  return (
    <div className="cartqty">
      <div className="stepper">
        <button type="button" aria-label={t("Decrease quantity")} disabled={pending || quantity <= min} onClick={() => set(quantity - 1)}>−</button>
        <output aria-label={t("Quantity")}>{quantity}</output>
        <button type="button" aria-label={t("Increase quantity")} disabled={pending || quantity >= max} onClick={() => set(quantity + 1)}>+</button>
      </div>
      <button type="button" className="link" disabled={pending} onClick={() => set(0)}>{t("Remove")}</button>
    </div>
  );
}
