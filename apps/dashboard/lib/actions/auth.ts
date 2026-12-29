"use server";

import { redirect } from "next/navigation";
import { prisma } from "@imerbela/db";
import { checkPassword } from "@imerbela/auth";
import { endAdminSession, startAdminSession } from "../session";

export async function loginAction(_prev: { error?: string } | null, form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const admin = await prisma.adminUser.findUnique({ where: { email } });
  if (!admin || !admin.isActive || !(await checkPassword(String(form.get("password") ?? ""), admin.passwordHash))) {
    return { error: "Wrong email or password." };
  }
  await prisma.adminUser.update({ where: { id: admin.id }, data: { lastLoginAt: new Date() } });
  await startAdminSession(admin.id);
  redirect("/");
}

export async function logoutAction() {
  await endAdminSession();
  redirect("/login");
}
