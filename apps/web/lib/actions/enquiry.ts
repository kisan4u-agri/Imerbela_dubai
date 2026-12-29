"use server";

import { prisma } from "@imerbela/db";
import { normalizeEmail } from "@imerbela/auth";

export type EnquiryState = { ok?: boolean; error?: string } | null;

/** Contact form: saved for the admin panel (Messages). */
export async function enquiryAction(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const get = (k: string) => String(form.get(k) ?? "").trim().slice(0, 2000);
  const data = { name: get("name"), email: get("email") || null, phone: get("phone") || null, message: get("message") };
  if (!data.name || !(data.email || data.phone) || !data.message) return { error: "Please add your name, an email or number, and a message." };
  if (data.email && !normalizeEmail(data.email)) return { error: "Enter a valid email address." };
  await prisma.contactMessage.create({ data });
  return { ok: true };
}
