import Link from "next/link";
import { prisma, type Prisma } from "@imerbela/db";
import { formatPrice } from "@imerbela/orders";
import { Pagination } from "@/components/Pagination";

export const metadata = { title: "Customers" };
const PER_PAGE = 50;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const q = sp.q?.trim();
  const where: Prisma.CustomerWhereInput = q
    ? { OR: [{ email: { contains: q, mode: "insensitive" } }, { phone: { contains: q.replace(/\s/g, "") } }, { firstName: { contains: q, mode: "insensitive" } }, { lastName: { contains: q, mode: "insensitive" } }] }
    : {};
  const [customers, total] = await Promise.all([
    prisma.customer.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE, include: { dealerProfile: true, _count: { select: { orders: true } } } }),
    prisma.customer.count({ where }),
  ]);
  const spent = await prisma.order.groupBy({
    by: ["customerId"],
    where: { customerId: { in: customers.map((c) => c.id) }, status: { notIn: ["CANCELLED", "PENDING"] } },
    _sum: { total: true },
  });
  const spentBy = new Map(spent.map((s) => [s.customerId, s._sum.total ?? 0]));

  return (
    <>
      <h1>Customers</h1>
      <form className="filters"><input name="q" defaultValue={q} placeholder="Name, email or phone" /><button className="btn btn--outline">Search</button></form>
      <p className="muted small">{total} customers</p>
      <section className="panel">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th className="num">Spent</th><th>Login</th></tr></thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>{[c.firstName, c.lastName].filter(Boolean).join(" ") || <span className="muted">—</span>}{c.role === "DEALER" && <div><span className="pill pill--dealer">Dealer</span> {c.dealerProfile && <Link href={`/dealers/${c.dealerProfile.id}`} className="small">{c.dealerProfile.storeName}</Link>}</div>}</td>
                  <td className="small">{c.email}</td>
                  <td className="small nowrap">{c.phone}</td>
                  <td>{c._count.orders > 0 ? <Link href={`/orders?customer=${c.id}`}>{c._count.orders}</Link> : 0}</td>
                  <td className="num">{formatPrice(spentBy.get(c.id) ?? 0)}</td>
                  <td className="small muted">{c.passwordHash ? "password" : "one-time code"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Pagination page={page} pages={Math.ceil(total / PER_PAGE)} params={{ q }} />
    </>
  );
}
