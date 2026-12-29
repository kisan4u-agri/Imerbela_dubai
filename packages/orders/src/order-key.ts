import { createHmac } from "node:crypto";

/** Lets a guest open their own order confirmation page without an account: /order/<id>?key=<orderKey>. */
export function orderKey(orderId: number): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");
  return createHmac("sha256", secret).update(`order:${orderId}`).digest("base64url").slice(0, 24);
}

export const checkOrderKey = (orderId: number, key: string | null | undefined) => !!key && key === orderKey(orderId);
