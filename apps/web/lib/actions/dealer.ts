"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { redirect } from "next/navigation";
import { prisma } from "@imerbela/db";
import { dealerDocsDir, isEmirate } from "@imerbela/orders";
import { getCustomer } from "../session";

export type DealerState = { error: string } | null;

const MAX = 5 * 1024 * 1024;
class DocError extends Error {}

/** The file type is read from the content, not from the name the browser sends. */
function docType(b: Buffer): string | null {
  if (b.subarray(0, 5).toString("latin1") === "%PDF-") return "pdf";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  return null;
}

async function saveDoc(file: FormDataEntryValue | null): Promise<string | null> {
  if (!(file instanceof File) || !file.size) return null;
  if (file.size > MAX) throw new DocError();
  const body = Buffer.from(await file.arrayBuffer());
  const ext = docType(body);
  if (!ext) throw new DocError();
  const name = `${randomUUID()}.${ext}`;
  await mkdir(dealerDocsDir(), { recursive: true });
  await writeFile(join(dealerDocsDir(), name), body);
  return name;
}

export async function applyDealerAction(_prev: DealerState, form: FormData): Promise<DealerState> {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login?next=/dealer/apply");
  const before = customer.dealerProfile;
  if (before && before.status !== "REJECTED") redirect("/dealer/status");

  const get = (k: string) => String(form.get(k) ?? "").trim().slice(0, 500);
  const trn = get("trn").replace(/\s/g, "");
  const data = {
    storeName: get("storeName"), contactName: get("contactName"), businessType: get("businessType") || null, tradeLicenseNo: get("tradeLicenseNo"),
    trn: trn || null, emirateCode: get("emirateCode"), city: get("city") || null, address: get("address"), message: get("message") || null,
  };
  if (!data.storeName || !data.contactName || !data.tradeLicenseNo || !data.address || !isEmirate(data.emirateCode)) return { error: "Please fill in all the required fields." };
  if (trn && !/^\d{15}$/.test(trn)) return { error: "The TRN has 15 digits." };

  let tradeLicenseDoc: string | null;
  let trnDoc: string | null;
  try {
    tradeLicenseDoc = (await saveDoc(form.get("tradeLicenseDoc"))) ?? before?.tradeLicenseDoc ?? null;
    trnDoc = (await saveDoc(form.get("trnDoc"))) ?? before?.trnDoc ?? null;
  } catch (e) {
    if (e instanceof DocError) return { error: "Attach a PDF, JPG or PNG up to 5 MB." };
    throw e;
  }
  if (!tradeLicenseDoc) return { error: "Please attach your trade licence." };

  const values = { ...data, tradeLicenseDoc, trnDoc, status: "PENDING" as const, rejectionReason: null };
  await prisma.dealerProfile.upsert({ where: { customerId: customer.id }, update: values, create: { customerId: customer.id, ...values } });
  redirect("/dealer/status");
}
