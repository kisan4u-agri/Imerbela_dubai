import Link from "next/link";
import { prisma, type OrderStatus, type Prisma } from "@imerbela/db";
import { Flash } from "@/components/Flash";
import { OrdersTable } from "@/components/OrdersTable";
import { Pagination } from "@/components/Pagination";

export const metadata = { title: "Orders" };
const PER_PAGE = 50;
const TABS: { label: string; status?: OrderStatus }[] = [
  { label: "All" }, { label: "To ship", status: "CONFIRMED" }, { label: "Shipped", status: "SHIPPED" }, { label: "Delivered", status: "DELIVERED" },
  { label: "Awaiting payment", status: "PENDING" }, { label: "Cancelled", status: "CANCELLED" },
];

type Search = { status?: string; q?: string; payment?: string; buyer?: string; customer?: string; page?: string; saved?: string; error?: string };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const q = sp.q?.trim();
  const num = q ? parseInt(q.replace(/\D/g, ""), 10) : NaN;
  const where: Prisma.OrderWhereInput = {
    ...(sp.status ? { status: sp.status as OrderStatus } : {}),
    ...(sp.payment ? { paymentMethod: sp.payment as "COD" | "BANK_TRANSFER" } : {}),
    ...(sp.buyer === "DEALER" || sp.buyer === "CUSTOMER" ? { buyerType: sp.buyer } : {}),
    ...(sp.customer ? { customerId: Number(sp.customer) } : {}),
    ...(q
      ? { OR: [
          ...(Number.isFinite(num) && String(num).length <= 6 ? [{ orderNumber: num }] : []),
          { email: { contains: q, mode: "insensitive" as const } },
          { phone: { contains: q.replace(/\s/g, "") } },
          { shippingAddress: { path: ["name"], string_contains: q } },
          { dealerStoreName: { contains: q, mode: "insensitive" as const } },
        ] }
      : {}),
  };
  const [orders, total] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    prisma.order.count({ where }),
  ]);
  const tabHref = (s?: string) => (s ? `/orders?status=${s}` : "/orders");

  return (
    <>
      <h1>Orders</h1>
      <Flash saved={sp.saved} error={sp.error} />
      <div className="tabs">
        {TABS.map((t) => <Link key={t.label} href={tabHref(t.status)} className={(sp.status ?? "") === (t.status ?? "") ? "is-active" : ""}>{t.label}</Link>)}
      </div>
      <form className="filters">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <input name="q" defaultValue={q} placeholder="Order number, name, email or phone" />
        <select name="payment" defaultValue={sp.payment ?? ""}>
          <option value="">Any payment</option><option value="COD">COD</option><option value="BANK_TRANSFER">Bank transfer</option>
        </select>
        <select name="buyer" defaultValue={sp.buyer ?? ""}>
          <option value="">Customers and dealers</option><option value="CUSTOMER">Customers</option><option value="DEALER">Dealers</option>
        </select>
        <button className="btn btn--outline">Filter</button>
      </form>
      <p className="muted small">{total} orders</p>
      <section className="panel"><OrdersTable orders={orders} /></section>
      <Pagination page={page} pages={Math.ceil(total / PER_PAGE)} params={{ status: sp.status, q, payment: sp.payment, buyer: sp.buyer, customer: sp.customer }} />
    </>
  );
}
