import { cookies } from "next/headers";
import { cache } from "react";
import { CART_COOKIE, createCart, getCart, getSettings, summarizeCart } from "@imerbela/orders";
import { cookieOptions } from "@imerbela/auth";
import { getBuyer } from "./session";

export const getCartToken = async () => (await cookies()).get(CART_COOKIE)?.value ?? null;

export async function setCartToken(token: string) {
  (await cookies()).set(CART_COOKIE, token, cookieOptions(90));
}

/** Current cart for rendering (read only, never creates a cart). */
export const getCartSummary = cache(async () => {
  const [cart, settings, buyer] = await Promise.all([getCart(await getCartToken()), getSettings(), getBuyer()]);
  return { cart, settings, buyer, summary: summarizeCart(cart, settings, buyer) };
});

/** For actions that write to the cart: the current cart, or a new one with its cookie set. */
export async function ensureCart(customerId?: number | null) {
  const existing = await getCart(await getCartToken());
  if (existing) return existing;
  const cart = await createCart(customerId);
  await setCartToken(cart.token);
  return cart;
}
