"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@imerbela/db";
import { requireAdmin } from "../session";
import { int, str } from "../form";

export async function messageAction(form: FormData) {
  await requireAdmin();
  const id = int(form, "id");
  const op = str(form, "op");
  if (op === "delete") await prisma.contactMessage.delete({ where: { id } });
  else await prisma.contactMessage.update({ where: { id }, data: { isRead: op === "read" } });
  revalidatePath("/", "layout");
}
