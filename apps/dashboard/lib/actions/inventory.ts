"use server";

import { revalidatePath } from "next/cache";
import { changeStock } from "@imerbela/orders";
import { requireAdmin } from "../session";
import { back, int, optStr, str } from "../form";

export async function setStockAction(form: FormData) {
  const admin = await requireAdmin();
  const variantId = int(form, "variantId");
  const amount = int(form, "amount");
  await changeStock(variantId, str(form, "mode") === "add" ? { add: amount } : { set: amount }, { adminId: admin.id, note: optStr(form, "note") });
  revalidatePath("/", "layout");
  back(str(form, "returnTo") || "/inventory", { saved: "Stock updated." });
}
