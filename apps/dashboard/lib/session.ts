import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "@imerbela/db";
import { cookieOptions, readSession, signSession } from "@imerbela/auth";

const COOKIE = "imbd_admin";
const DAYS = 7;

export const getAdmin = cache(async () => {
  const session = await readSession((await cookies()).get(COOKIE)?.value, process.env.ADMIN_SESSION_SECRET, "admin");
  if (!session) return null;
  const admin = await prisma.adminUser.findUnique({ where: { id: session.id } });
  return admin?.isActive ? admin : null;
});

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/login");
  return admin;
}

export async function requireOwner() {
  const admin = await requireAdmin();
  if (admin.role !== "OWNER") redirect("/?error=Only the owner can do that");
  return admin;
}

export async function startAdminSession(adminId: number) {
  const token = await signSession({ sub: String(adminId), kind: "admin" }, process.env.ADMIN_SESSION_SECRET, DAYS);
  (await cookies()).set(COOKIE, token, cookieOptions(DAYS));
}

export async function endAdminSession() {
  (await cookies()).delete(COOKIE);
}
