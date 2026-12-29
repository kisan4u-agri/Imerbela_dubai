import { prisma } from "@imerbela/db";

/** Orders with what the account lists show of them: the first item and its picture. */
export const listOrders = (customerId: number, take?: number) =>
  prisma.order.findMany({
    where: { customerId }, take, orderBy: { createdAt: "desc" },
    include: { items: { where: { parentId: null }, orderBy: { id: "asc" }, include: { variant: { include: { image: true, product: { include: { images: { take: 1, orderBy: { position: "asc" } } } } } } } } },
  });
export type AccountOrder = Awaited<ReturnType<typeof listOrders>>[number];

export const ACTIVE = ["PENDING", "CONFIRMED", "SHIPPED"] as const;

export const maskPhone = (p: string | null) => (p && p.length > 8 ? `${p.slice(0, 6)}•••••${p.slice(-2)}` : null);
export const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => Array.from(w)[0]).join("").toUpperCase();
