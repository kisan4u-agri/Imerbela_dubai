"use client";

import { useActionState } from "react";
import { addToCartAction, type CartActionState } from "@/lib/actions/cart";
import { useI18n } from "./I18n";

/** One-tap add used on product cards. */
export function AddButton({ variantId, disabled, label }: { variantId: number; disabled?: boolean; label: string }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState<CartActionState, FormData>(addToCartAction, null);
  return (
    <form action={action}>
      <input type="hidden" name="variantId" value={variantId} />
      <button className="btn btn--line btn--block" disabled={disabled || pending} aria-label={`${t("Add to cart")}: ${label}`}>
        {disabled ? t("Sold out") : pending ? t("Adding…") : t("Add to cart")}
      </button>
      <span role="status" className={state && !state.ok ? "error" : "ok"}>{state && t(state.message)}</span>
    </form>
  );
}
