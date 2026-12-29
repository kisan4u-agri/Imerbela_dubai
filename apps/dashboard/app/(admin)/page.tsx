import Link from "next/link";
import { prisma } from "@imerbela/db";
import { availableQty, formatPrice, variantStockInclude } from "@imerbela/orders";
import { Flash } from "@/components/Flash";
import { startOfToday } from "@/lib/date";
import { OrdersTable } from "@/components/OrdersTable";

export default async function Overview({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const startOfDay = startOfToday();
  const since30 = new Date(Date.now() - 30 * 864e5);
  const live = { status: { notIn: ["CANCELLED", "PENDING"] as ("CANCELLED" | "PENDING")[] } };

  const [today, month, dealerMonth, toShip, codDue, transfers, applications, recent, variants] = await Promise.all([
    prisma.order.aggregate({ where: { ...live, createdAt: { gte: startOfDay } }, _count: true, _sum: { total: true } }),
    prisma.order.aggregate({ where: { ...live, createdAt: { gte: since30 } }, _count: true, _sum: { total: true } }),
    prisma.order.aggregate({ where: { ...live, buyerType: "DEALER", createdAt: { gte: since30 } }, _count: true, _sum: { total: true } }),
    prisma.order.count({ where: { status: "CONFIRMED" } }),
    prisma.order.aggregate({ where: { paymentMethod: "COD", paymentStatus: "PENDING", status: { in: ["CONFIRMED", "SHIPPED"] } }, _sum: { total: true }, _count: true }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.dealerProfile.count({ where: { status: "PENDING" } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.productVariant.findMany({ where: { isSellable: true, product: { status: "ACTIVE" } }, include: { ...variantStockInclude, product: true } }),
  ]);
  const low = variants.map((v) => ({ v, qty: availableQty(v) })).filter((x) => x.qty < 10).sort((a, b) => a.qty - b.qty);

  return (
    <>
      <h1>Overview</h1>
      <Flash error={error} />
      <div className="stats">
        <div className="stat"><span>Today</span><b>{formatPrice(today._sum.total ?? 0)}</b><small>{today._count} orders</small></div>
        <div className="stat"><span>Last 30 days</span><b>{formatPrice(month._sum.total ?? 0)}</b><small>{month._count} orders</small></div>
        <Link href="/orders?status=CONFIRMED" className="stat"><span>To ship</span><b>{toShip}</b><small>confirmed orders</small></Link>
        <div className="stat"><span>COD to collect</span><b>{formatPrice(codDue._sum.total ?? 0)}</b><small>{codDue._count} orders</small></div>
        <div className="stat"><span>Customers, 30 days</span><b>{formatPrice((month._sum.total ?? 0) - (dealerMonth._sum.total ?? 0))}</b><small>{month._count - dealerMonth._count} orders</small></div>
        <div className="stat"><span>Dealers, 30 days</span><b>{formatPrice(dealerMonth._sum.total ?? 0)}</b><small>{dealerMonth._count} orders</small></div>
        <Link href="/orders?status=PENDING" className="stat"><span>Waiting for transfer</span><b>{transfers}</b><small>dealer orders</small></Link>
        <Link href="/dealers" className="stat"><span>Dealer applications</span><b>{applications}</b><small>to review</small></Link>
      </div>
      <div className="two-col">
        <section className="panel">
          <div className="panel__head"><h2>Recent orders</h2><Link href="/orders">All orders →</Link></div>
          <OrdersTable orders={recent} />
        </section>
        <section className="panel">
          <div className="panel__head"><h2>Low stock</h2><Link href="/inventory">Inventory →</Link></div>
          {low.length === 0 ? <p className="muted">Everything on sale has 10 or more in stock.</p> : (
            <ul className="list">
              {low.map(({ v, qty }) => (
                <li key={v.id}>
                  <Link href={`/products/${v.productId}`}>{v.product.title.slice(0, 48)}</Link>
                  <span className="muted small"> {v.title !== "Default" && v.title}</span>
                  <b className={qty <= 0 ? "red" : "amber"}>{qty <= 0 ? "Sold out" : qty}</b>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
