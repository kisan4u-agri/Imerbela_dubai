"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addToCart, CartError, setCartItemQty } from "@imerbela/orders";
import { ensureCart, getCartSummary } from "../cart";
import { getCustomer } from "../session";

export type CartActionState = { ok: boolean; message: string } | null;

export async function addToCartAction(_prev: CartActionState, form: FormData): Promise<CartActionState> {
  const customer = await getCustomer();
  try {
    const cart = await ensureCart(customer?.id);
    await addToCart(cart.id, Number(form.get("variantId")), Math.floor(Number(form.get("quantity"))) || 1, customer?.role ?? "CUSTOMER");
  } catch (e) {
    if (e instanceof CartError) return { ok: false, message: e.message };
    throw e;
  }
  if (form.get("buyNow")) redirect("/checkout");
  revalidatePath("/", "layout");
  return { ok: true, message: "Added to your cart." };
}

/** Dealer order sheet: every field is named qty-<variantId>. */
export async function addSheetAction(_prev: CartActionState, form: FormData): Promise<CartActionState> {
  const customer = await getCustomer();
  if (customer?.role !== "DEALER") redirect("/dealer");
  const lines = [...form.entries()].flatMap(([k, v]) => {
    const id = /^qty-(\d+)$/.exec(k)?.[1];
    const qty = Math.floor(Number(v));
    return id && qty > 0 ? [{ id: Number(id), qty }] : [];
  });
  if (!lines.length) return { ok: false, message: "Type a quantity for at least one pack." };
  const cart = await ensureCart(customer.id);
  try {
    for (const l of lines) await addToCart(cart.id, l.id, l.qty, "DEALER");
  } catch (e) {
    revalidatePath("/", "layout");
    if (e instanceof CartError) return { ok: false, message: e.message };
    throw e;
  }
  redirect("/cart");
}

export async function updateCartItemAction(form: FormData) {
  const { cart, buyer } = await getCartSummary();
  if (cart) await setCartItemQty(cart.id, Number(form.get("variantId")), Number(form.get("quantity")), buyer);
  revalidatePath("/", "layout");
}
