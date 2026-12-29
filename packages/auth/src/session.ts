import { SignJWT, jwtVerify } from "jose";

/** Signed, httpOnly session cookies. The storefront and the admin panel use different secrets. */
export type SessionPayload = { sub: string; kind: "customer" | "admin" };

const key = (secret: string | undefined) => {
  if (!secret) throw new Error("Session secret is not set (SESSION_SECRET / ADMIN_SESSION_SECRET in .env)");
  return new TextEncoder().encode(secret);
};

export async function signSession(payload: SessionPayload, secret: string | undefined, maxAgeDays: number) {
  return new SignJWT({ kind: payload.kind })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${maxAgeDays}d`)
    .sign(key(secret));
}

export async function readSession(token: string | undefined, secret: string | undefined, kind: SessionPayload["kind"]) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(secret));
    if (payload.kind !== kind || !payload.sub) return null;
    return { id: Number(payload.sub) };
  } catch {
    return null;
  }
}

export const cookieOptions = (maxAgeDays: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: maxAgeDays * 24 * 60 * 60,
});
