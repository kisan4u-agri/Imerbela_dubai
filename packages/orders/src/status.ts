import { prisma, type OrderStatus, type PaymentStatus } from "@imerbela/db";
import { sendShippedEmail } from "./email";
import { deductOrderStock, restockOrder } from "./stock";

/** Which status can follow which. The admin only offers these, and the server refuses the rest. */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "RETURNED"],
  DELIVERED: ["RETURNED"],
  CANCELLED: ["CONFIRMED"],
  RETURNED: [],
};

export class StatusError extends Error {}

/** Moves an order along. Cancelling or returning puts the stock back; reopening takes it again. */
export async function updateOrderStatus(orderId: number, status: OrderStatus, opts: { adminId?: number | null; note?: string | null; notifyCustomer?: boolean } = {}) {
  const now = new Date();
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${orderId} FOR UPDATE`;
    const before = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
    if (!NEXT_STATUSES[before.status].includes(status)) throw new StatusError(`A ${before.status.toLowerCase()} order can't be marked ${status.toLowerCase()}.`);

    let paymentStatus: PaymentStatus | undefined;
    if (before.paymentStatus === "PENDING") {
      if (status === "DELIVERED" && before.paymentMethod === "COD") paymentStatus = "PAID"; // cash collected
      if (status === "CONFIRMED" && before.status === "PENDING" && before.paymentMethod === "BANK_TRANSFER") paymentStatus = "PAID"; // transfer received
      if (status === "CANCELLED") paymentStatus = "VOIDED";
    }
    if (before.status === "CANCELLED" && before.paymentStatus === "VOIDED") paymentStatus = "PENDING";

    await tx.order.update({
      where: { id: orderId },
      data: {
        status,
        ...(paymentStatus ? { paymentStatus } : {}),
        ...(paymentStatus === "PAID" ? { paidAt: now } : {}),
        ...(status === "SHIPPED" ? { shippedAt: before.shippedAt ?? now } : {}),
        ...(status === "DELIVERED" ? { deliveredAt: now } : {}),
        cancelledAt: status === "CANCELLED" ? now : null,
        history: { create: { status, note: opts.note ?? null, adminId: opts.adminId ?? null } },
      },
    });
    if (status === "CANCELLED") await restockOrder(tx, orderId, "ORDER_CANCELLED", opts.adminId);
    else if (status === "RETURNED") await restockOrder(tx, orderId, "RETURN", opts.adminId);
    else await deductOrderStock(tx, orderId);
  });
  if (status === "SHIPPED" && opts.notifyCustomer !== false) await sendShippedEmail(orderId);
}
