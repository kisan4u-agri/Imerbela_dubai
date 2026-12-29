"use server";

import { revalidatePath } from "next/cache";
import { prisma, type ApplicationStatus } from "@imerbela/db";
import { sendDealerDecisionEmail } from "@imerbela/orders";
import { requireAdmin } from "../session";
import { back, int, optStr, str } from "../form";

/** Which decisions make sense from each state. */
const ALLOWED: Record<ApplicationStatus, ApplicationStatus[]> = {
  PENDING: ["APPROVED", "REJECTED"],
  APPROVED: ["SUSPENDED"],
  REJECTED: ["APPROVED"],
  SUSPENDED: ["APPROVED"],
};

/** Approve, reject or suspend. The customer's role changes in the same transaction, so dealer prices switch on or off at once. */
export async function decideDealerAction(form: FormData) {
  const admin = await requireAdmin();
  const id = int(form, "id");
  const status = str(form, "status") as ApplicationStatus;
  const reason = optStr(form, "reason");
  const before = await prisma.dealerProfile.findUniqueOrThrow({ where: { id }, include: { customer: true } });
  if (!ALLOWED[before.status].includes(status)) back(`/dealers/${id}`, { error: "This application was already decided. Reload the page." });
  if (status !== "APPROVED" && !reason) back(`/dealers/${id}`, { error: "Write a reason. The dealer will see it." });

  const done = await prisma.$transaction(async (tx) => {
    // Guarded by the old status, so two admins can't decide the same application differently
    const { count } = await tx.dealerProfile.updateMany({
      where: { id, status: before.status },
      data: { status, rejectionReason: status === "APPROVED" ? null : reason, reviewedById: admin.id, reviewedAt: new Date() },
    });
    if (count) await tx.customer.update({ where: { id: before.customerId }, data: { role: status === "APPROVED" ? "DEALER" : "CUSTOMER" } });
    return count > 0;
  });
  if (!done) back(`/dealers/${id}`, { error: "This application was already decided. Reload the page." });
  if (status !== "SUSPENDED" && before.customer.email) await sendDealerDecisionEmail(before.customer.email, { approved: status === "APPROVED", storeName: before.storeName, reason });
  revalidatePath("/", "layout");
  back(`/dealers/${id}`, { saved: status === "APPROVED" ? "Approved. They now see dealer packs and prices." : status === "REJECTED" ? "Application rejected." : "Dealer account suspended. They see customer prices again." });
}

export async function dealerNoteAction(form: FormData) {
  await requireAdmin();
  const id = int(form, "id");
  await prisma.dealerProfile.update({ where: { id }, data: { adminNote: optStr(form, "adminNote") } });
  back(`/dealers/${id}`, { saved: "Note saved." });
}
