import { cookies } from "next/headers";
import { cache } from "react";
import { prisma, type BuyerRole } from "@imerbela/db";
import { cookieOptions, readSession, signSession } from "@imerbela/auth";

const COOKIE = "imbd_session";
const DAYS = 60;

export const getCustomer = cache(async () => {
  const session = await readSession((await cookies()).get(COOKIE)?.value, process.env.SESSION_SECRET, "customer");
  if (!session) return null;
  const customer = await prisma.customer.findUnique({ where: { id: session.id }, include: { dealerProfile: true } });
  return customer && !customer.isBlocked ? customer : null;
});

/** Which side of the shop this visitor sees. Read from the database on every request, so approving or suspending a dealer works at once. */
export const getBuyer = async (): Promise<BuyerRole> => (await getCustomer())?.role ?? "CUSTOMER";

export async function startCustomerSession(customerId: number) {
  const token = await signSession({ sub: String(customerId), kind: "customer" }, process.env.SESSION_SECRET, DAYS);
  (await cookies()).set(COOKIE, token, cookieOptions(DAYS));
}

export async function endCustomerSession() {
  (await cookies()).delete(COOKIE);
}
