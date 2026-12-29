"use server";

import { revalidatePath } from "next/cache";
import { prisma, type OrderStatus, type PaymentStatus } from "@imerbela/db";
import { ensureInvoiceNumber, sendOrderConfirmation, StatusError, StockError, updateOrderStatus } from "@imerbela/orders";
import { requireAdmin } from "../session";
import { back, bool, int, optStr, str } from "../form";

const STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED", "RETURNED"];
const PAYMENT_STATUSES: PaymentStatus[] = ["PENDING", "PAID", "FAILED", "VOIDED", "REFUNDED", "PARTIALLY_REFUNDED"];

export async function changeOrderStatusAction(form: FormData) {
  const admin = await requireAdmin();
  const id = int(form, "orderId");
  const status = str(form, "status") as OrderStatus;
  if (!STATUSES.includes(status)) back(`/orders/${id}`, { error: "Unknown status." });
  // Save tracking first so the "shipped" email includes it
  if (form.has("trackingNumber")) {
    await prisma.order.update({ where: { id }, data: { trackingNumber: optStr(form, "trackingNumber"), courier: optStr(form, "courier") } });
  }
  try {
    await updateOrderStatus(id, status, { adminId: admin.id, note: optStr(form, "note"), notifyCustomer: bool(form, "notify") });
  } catch (e) {
    if (e instanceof StatusError || e instanceof StockError) back(`/orders/${id}`, { error: e.message });
    throw e;
  }
  revalidatePath("/orders");
  back(`/orders/${id}`, { saved: `Order marked ${status.toLowerCase()}.` });
}

export async function updateOrderDetailsAction(form: FormData) {
  await requireAdmin();
  const id = int(form, "orderId");
  const paymentStatus = str(form, "paymentStatus") as PaymentStatus;
  const before = await prisma.order.findUniqueOrThrow({ where: { id } });
  await prisma.order.update({
    where: { id },
    data: {
      trackingNumber: optStr(form, "trackingNumber"),
      courier: optStr(form, "courier"),
      internalNote: optStr(form, "internalNote"),
      ...(PAYMENT_STATUSES.includes(paymentStatus) ? { paymentStatus, ...(paymentStatus === "PAID" && !before.paidAt ? { paidAt: new Date() } : {}) } : {}),
    },
  });
  revalidatePath("/orders");
  back(`/orders/${id}`, { saved: "Order updated." });
}

export async function resendConfirmationAction(form: FormData) {
  await requireAdmin();
  const id = int(form, "orderId");
  await sendOrderConfirmation(id);
  back(`/orders/${id}`, { saved: "Confirmation email sent again." });
}

export async function generateInvoiceAction(form: FormData) {
  await requireAdmin();
  const id = int(form, "orderId");
  const number = await ensureInvoiceNumber(id);
  revalidatePath(`/orders/${id}`);
  back(`/orders/${id}`, { saved: `Invoice ${number} is ready.` });
}
