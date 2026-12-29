"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getWishlist, WISH_COOKIE } from "../wishlist";

export async function toggleWishAction(productId: number) {
  const list = await getWishlist();
  const next = list.includes(productId) ? list.filter((i) => i !== productId) : [Number(productId), ...list].slice(0, 60);
  (await cookies()).set(WISH_COOKIE, next.join("."), { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true });
  revalidatePath("/", "layout");
}
