import { cookies } from "next/headers";
import { cache } from "react";

export const WISH_COOKIE = "imbd_wish";

/** Saved products live in a cookie, so guests can use the wishlist too. */
export const getWishlist = cache(async () => ((await cookies()).get(WISH_COOKIE)?.value ?? "").split(".").map(Number).filter((n) => Number.isInteger(n) && n > 0));
