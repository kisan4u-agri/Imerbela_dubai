/**
 * Stock moves only through these helpers so every change leaves a StockMovement row.
 * Orders deduct from their leaf lines: a combo's own line is skipped and its component
 * lines (created at checkout) carry the quantities.
 */
import { prisma, type Prisma, type StockReason } from "@imerbela/db";

type Tx = Prisma.TransactionClient;

export class StockError extends Error {}

/** What this order currently holds, per variant. Positive = taken from stock. */
async function heldByOrder(tx: Tx, orderId: number) {
  const moves = await tx.stockMovement.groupBy({ by: ["variantId"], where: { orderId }, _sum: { change: true } });
  return moves.map((m) => ({ variantId: m.variantId, qty: -(m._sum.change ?? 0) })).filter((m) => m.qty > 0);
}

/** Takes the order's items out of stock, once. Fails if two buyers race for the last piece. */
export async function deductOrderStock(tx: Tx, orderId: number) {
  if ((await heldByOrder(tx, orderId)).length) return;
  const items = await tx.orderItem.findMany({
    where: { orderId, variantId: { not: null }, components: { none: {} } },
    include: { variant: true },
  });
  for (const { variant: v, quantity } of items) {
    if (!v?.trackInventory) continue;
    const done = await tx.productVariant.updateMany({
      where: { id: v.id, ...(v.allowBackorder ? {} : { stockQty: { gte: quantity } }) },
      data: { stockQty: { decrement: quantity } },
    });
    if (!done.count) throw new StockError(`Not enough stock left for ${v.sku}.`);
    await tx.stockMovement.create({ data: { variantId: v.id, change: -quantity, reason: "ORDER", orderId } });
  }
}

/** Puts back exactly what the order still holds. */
export async function restockOrder(tx: Tx, orderId: number, reason: "ORDER_CANCELLED" | "RETURN", adminId?: number | null) {
  for (const { variantId, qty } of await heldByOrder(tx, orderId)) {
    await tx.productVariant.update({ where: { id: variantId }, data: { stockQty: { increment: qty } } });
    await tx.stockMovement.create({ data: { variantId, change: qty, reason, orderId, adminId: adminId ?? null } });
  }
}

/** Admin stock change, either "add N" or "set to N". The movement records the difference. */
export async function changeStock(variantId: number, change: { add: number } | { set: number }, opts: { adminId?: number | null; note?: string | null } = {}) {
  return prisma.$transaction(async (tx) => {
    // Lock the row so an order placed at the same moment isn't overwritten
    const [row] = await tx.$queryRaw<{ stockQty: number }[]>`SELECT "stockQty" FROM "ProductVariant" WHERE id = ${variantId} FOR UPDATE`;
    if (!row) throw new StockError("Variant not found.");
    const delta = "add" in change ? change.add : change.set - row.stockQty;
    if (!delta) return;
    const reason: StockReason = delta > 0 ? "RESTOCK" : "ADJUSTMENT";
    await tx.stockMovement.create({ data: { variantId, change: delta, reason, adminId: opts.adminId ?? null, note: opts.note ?? null } });
    await tx.productVariant.update({ where: { id: variantId }, data: { stockQty: { increment: delta } } });
  });
}
