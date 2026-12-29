"use server";

import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { prisma } from "@imerbela/db";
import { checkPassword, hashPassword, normalizeEmail, normalizePhone, OtpError, parseIdentifier, requestOtp, verifyOtp } from "@imerbela/auth";
import { CART_COOKIE, mergeCartOnLogin } from "@imerbela/orders";
import { getCartToken, setCartToken } from "../cart";
import { safePath as safeNext } from "../format";
import { endCustomerSession, startCustomerSession } from "../session";

export type AuthState = { error?: string; otpSentTo?: string; identifier?: string } | null;

async function finishLogin(customerId: number, next: string): Promise<never> {
  await startCustomerSession(customerId);
  const { role } = await prisma.customer.findUniqueOrThrow({ where: { id: customerId } });
  await setCartToken(await mergeCartOnLogin(await getCartToken(), customerId, role));
  // Replace, so the back button skips the sign-in page
  redirect(next, RedirectType.replace);
}

export async function passwordLoginAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const id = parseIdentifier(String(form.get("identifier") ?? ""));
  const password = String(form.get("password") ?? "");
  if (!id) return { error: "Enter a valid email or UAE mobile number." };
  const customer = await prisma.customer.findFirst({ where: id });
  if (!customer || customer.isBlocked || !(await checkPassword(password, customer.passwordHash))) {
    return { error: "Email, number or password is incorrect.", identifier: String(form.get("identifier")) };
  }
  return finishLogin(customer.id, safeNext(form.get("next")));
}

export async function sendOtpAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const raw = String(form.get("identifier") ?? "");
  const id = parseIdentifier(raw);
  if (!id) return { error: "Enter a valid email or UAE mobile number.", identifier: raw };
  try {
    await requestOtp(id);
  } catch (e) {
    if (e instanceof OtpError) return { error: e.message, identifier: raw, otpSentTo: "email" in id ? id.email : id.phone };
    throw e;
  }
  return { otpSentTo: "email" in id ? id.email : id.phone, identifier: raw };
}

/** OTP sign-in also signs up: a new email/phone gets an account on the spot. */
export async function verifyOtpAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const target = String(form.get("target") ?? "");
  const code = String(form.get("code") ?? "");
  if (!(await verifyOtp(target, code))) return { error: "That code is wrong or has expired.", otpSentTo: target };
  const isEmail = target.includes("@");
  const where = isEmail ? { email: target } : { phone: target };
  const now = new Date();
  const customer =
    (await prisma.customer.findFirst({ where })) ??
    (await prisma.customer.create({ data: { ...where } }));
  if (customer.isBlocked) return { error: "This account is blocked. Please contact us." };
  await prisma.customer.update({ where: { id: customer.id }, data: isEmail ? { emailVerifiedAt: now } : { phoneVerifiedAt: now } });
  return finishLogin(customer.id, safeNext(form.get("next")));
}

export async function registerAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = normalizeEmail(String(form.get("email") ?? ""));
  const phoneRaw = String(form.get("phone") ?? "");
  const phone = phoneRaw ? normalizePhone(phoneRaw) : null;
  const password = String(form.get("password") ?? "");
  const firstName = String(form.get("firstName") ?? "").trim() || null;
  const lastName = String(form.get("lastName") ?? "").trim() || null;
  if (!email) return { error: "Enter a valid email address." };
  if (phoneRaw && !phone) return { error: "Enter a valid UAE mobile number, like 050 123 4567." };
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };

  // Someone who only checked out as a guest has an account without a password. They must prove the
  // email or number is theirs with a one-time code, otherwise anyone could register it and read their orders.
  const taken = await prisma.customer.findFirst({ where: { OR: [{ email }, ...(phone ? [{ phone }] : [])] } });
  if (taken) return { error: "You already have an account with this email or number. Sign in with a one-time code." };
  const customer = await prisma.customer.create({ data: { email, phone, firstName, lastName, passwordHash: await hashPassword(password) } });
  return finishLogin(customer.id, safeNext(form.get("next")));
}

export async function logoutAction() {
  await endCustomerSession();
  (await cookies()).delete(CART_COOKIE);
  redirect("/");
}
