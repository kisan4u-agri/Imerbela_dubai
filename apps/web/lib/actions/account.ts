"use server";

import { revalidatePath } from "next/cache";
import { normalizePhone } from "@imerbela/auth";
import { prisma } from "@imerbela/db";
import { isEmirate } from "@imerbela/orders";
import { getCustomer } from "../session";

export type SaveState = { ok: boolean; message: string } | null;
const fail = (message: string): SaveState => ({ ok: false, message });
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim().slice(0, 200);

export async function saveProfileAction(form: FormData): Promise<SaveState> {
  const customer = await getCustomer();
  if (!customer) return fail("Please sign in again.");
  const firstName = text(form, "firstName");
  if (!firstName) return fail("Please enter your first name.");
  await prisma.customer.update({ where: { id: customer.id }, data: { firstName, lastName: text(form, "lastName") || null } });
  revalidatePath("/account", "layout");
  return { ok: true, message: "Saved." };
}

export async function saveAddressAction(form: FormData): Promise<SaveState> {
  const customer = await getCustomer();
  if (!customer) return fail("Please sign in again.");
  const phone = normalizePhone(text(form, "phone"));
  const data = { name: text(form, "name"), line1: text(form, "line1"), line2: text(form, "line2") || null, area: text(form, "area"), emirateCode: text(form, "emirateCode") };
  if (!data.name || !data.line1 || !data.area) return fail("Please fill in your name and full address.");
  if (!isEmirate(data.emirateCode)) return fail("Choose your emirate.");
  if (!phone) return fail("Enter a valid UAE mobile number, like 050 123 4567.");
  const id = Number(form.get("id")) || 0;
  const customerId = customer.id;
  if (id) {
    // Matching on the customer too, so nobody can change someone else's address by its number
    const { count } = await prisma.address.updateMany({ where: { id, customerId }, data: { ...data, phone } });
    if (!count) return fail("Something went wrong. Please try again.");
  } else {
    if ((await prisma.address.count({ where: { customerId } })) >= 20) return fail("You can save up to 20 addresses.");
    const hasDefault = await prisma.address.count({ where: { customerId, isDefault: true } });
    await prisma.address.create({ data: { ...data, phone, customerId, isDefault: !hasDefault } });
  }
  revalidatePath("/account", "layout");
  return { ok: true, message: "Saved." };
}

export async function addressAction(id: number, op: "default" | "delete") {
  const customer = await getCustomer();
  const own = customer && (await prisma.address.findFirst({ where: { id: Number(id) || 0, customerId: customer.id } }));
  if (!own) return;
  const customerId = own.customerId;
  if (op === "delete") {
    await prisma.address.delete({ where: { id: own.id } });
    const next = own.isDefault && (await prisma.address.findFirst({ where: { customerId }, orderBy: { id: "desc" } }));
    if (next) await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
  } else {
    await prisma.$transaction([
      prisma.address.updateMany({ where: { customerId }, data: { isDefault: false } }),
      prisma.address.update({ where: { id: own.id }, data: { isDefault: true } }),
    ]);
  }
  revalidatePath("/account", "layout");
}
