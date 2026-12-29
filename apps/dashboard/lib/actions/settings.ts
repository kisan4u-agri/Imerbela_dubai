"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@imerbela/db";
import { hashPassword } from "@imerbela/auth";
import { getSettings, saveContentPage, saveSetting, CONTENT_PAGES } from "@imerbela/orders";
import { requireAdmin, requireOwner } from "../session";
import { back, bool, int, money, optStr, slugify, str } from "../form";

export async function saveStoreSettingsAction(form: FormData) {
  await requireAdmin();
  const current = await getSettings();
  const trn = str(form, "trn").replace(/\s/g, "");
  if (trn && !/^\d{15}$/.test(trn)) back("/settings", { error: "A UAE TRN has 15 digits. Nothing was saved." });
  await saveSetting("shipping", {
    fee: money(form, "shippingFee") ?? 0, freeAbove: money(form, "freeAbove") ?? 0,
    dealerFee: money(form, "dealerFee") ?? 0, dealerFreeAbove: money(form, "dealerFreeAbove") ?? 0,
    label: str(form, "shippingLabel") || "Standard delivery",
  });
  await saveSetting("vat", { ...current.vat, trn: trn || null });
  await saveSetting("payments", { cod: bool(form, "cod"), dealerCod: bool(form, "dealerCod"), bankTransfer: bool(form, "bankTransfer"), bankDetails: str(form, "bankDetails") });
  await saveSetting("orders", { prefix: str(form, "orderPrefix"), nextNumber: Math.max(int(form, "nextNumber", current.orders.nextNumber), 1) });
  await saveSetting("store", { name: str(form, "storeName") || "Imerbela", email: str(form, "storeEmail"), phone: str(form, "storePhone"), whatsapp: current.store.whatsapp, address: str(form, "storeAddress") });
  await saveSetting("invoice", {
    prefix: str(form, "invoicePrefix"),
    nextNumber: Math.max(int(form, "invoiceNextNumber", current.invoice.nextNumber), 1),
    legalName: str(form, "invoiceLegalName"),
    address: str(form, "invoiceAddress"),
    footer: str(form, "invoiceFooter"),
  });
  revalidatePath("/", "layout");
  back("/settings", { saved: "Settings saved." });
}

export async function savePageAction(form: FormData) {
  await requireAdmin();
  const slug = str(form, "slug");
  if (!CONTENT_PAGES.some((p) => p.slug === slug)) back("/settings/pages", { error: "Unknown page." });
  await saveContentPage(slug, { title: str(form, "title"), html: str(form, "html") });
  back(`/settings/pages?page=${slug}`, { saved: "Page saved." });
}

export async function saveCategoryAction(form: FormData) {
  await requireAdmin();
  const id = int(form, "id");
  const name = str(form, "name");
  if (!name) back("/settings/categories", { error: "Category needs a name." });
  const data = { name, nameAr: optStr(form, "nameAr"), slug: slugify(str(form, "slug") || name), description: optStr(form, "description"), sortOrder: int(form, "sortOrder"), isVisible: bool(form, "isVisible") };
  const clash = await prisma.category.findFirst({ where: { slug: data.slug, ...(id ? { id: { not: id } } : {}) } });
  if (clash) back("/settings/categories", { error: `The link name "${data.slug}" is already used.` });
  if (id) await prisma.category.update({ where: { id }, data });
  else await prisma.category.create({ data });
  revalidatePath("/", "layout");
  back("/settings/categories", { saved: "Category saved." });
}

export async function addAdminAction(form: FormData) {
  await requireOwner();
  const email = str(form, "email").toLowerCase();
  const password = str(form, "password");
  if (!email.includes("@") || password.length < 8) back("/settings", { error: "Enter an email and a password of at least 8 characters." });
  if (await prisma.adminUser.findUnique({ where: { email } })) back("/settings", { error: "That admin already exists." });
  await prisma.adminUser.create({ data: { email, name: str(form, "name") || email, passwordHash: await hashPassword(password), role: "STAFF" } });
  back("/settings", { saved: `Staff login created for ${email}.` });
}

export async function toggleAdminAction(form: FormData) {
  const owner = await requireOwner();
  const id = int(form, "id");
  if (id === owner.id) back("/settings", { error: "You can't disable yourself." });
  const admin = await prisma.adminUser.findUniqueOrThrow({ where: { id } });
  await prisma.adminUser.update({ where: { id }, data: { isActive: !admin.isActive } });
  back("/settings", { saved: admin.isActive ? "Login disabled." : "Login enabled." });
}
