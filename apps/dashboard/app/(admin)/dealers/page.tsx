import Link from "next/link";
import { prisma, type ApplicationStatus } from "@imerbela/db";
import { emirateName, formatPrice } from "@imerbela/orders";
import { DealerStatusBadge } from "@/components/Badges";
import { Flash } from "@/components/Flash";
import { day } from "@/lib/date";

export const metadata = { title: "Dealers" };

const TABS: [ApplicationStatus | "", string][] = [["PENDING", "To review"], ["APPROVED", "Approved"], ["REJECTED", "Rejected"], ["SUSPENDED", "Suspended"], ["", "All"]];

export default async function DealersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; saved?: string; error?: string }> }) {
  const sp = await searchParams;
  const counts = Object.fromEntries((await prisma.dealerProfile.groupBy({ by: ["status"], _count: true })).map((c) => [c.status, c._count]));
  // Opens on the applications that need a decision, or on everyone when there are none
  const status = TABS.some(([s]) => s === sp.status) ? sp.status : counts.PENDING ? "PENDING" : "";
  const q = sp.q?.trim();
  const dealers = await prisma.dealerProfile.findMany({
    where: {
      ...(status ? { status: status as ApplicationStatus } : {}),
      ...(q ? { OR: [{ storeName: { contains: q, mode: "insensitive" } }, { contactName: { contains: q, mode: "insensitive" } }, { tradeLicenseNo: { contains: q, mode: "insensitive" } }, { customer: { email: { contains: q, mode: "insensitive" } } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { customer: { select: { id: true, email: true, phone: true } } },
  });
  const sales = new Map(
    (await prisma.order.groupBy({ by: ["customerId"], where: { buyerType: "DEALER", customerId: { in: dealers.map((d) => d.customerId) }, status: { notIn: ["CANCELLED", "PENDING", "RETURNED"] } }, _sum: { total: true }, _count: true })).map((s) => [s.customerId, s]),
  );
  return (
    <>
      <h1>Dealers</h1>
      <Flash saved={sp.saved} error={sp.error} />
      <div className="tabs">{TABS.map(([s, l]) => <Link key={s} href={`/dealers?status=${s}`} className={status === s ? "is-active" : ""}>{l}{s && counts[s] ? ` (${counts[s]})` : ""}</Link>)}</div>
      <form className="filters"><input type="hidden" name="status" value={status} /><input name="q" defaultValue={q} placeholder="Shop, contact, licence number or email" /><button className="btn btn--outline">Search</button></form>
      <section className="panel">
        {!dealers.length ? <p className="muted">No dealers here.</p> : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Shop</th><th>Contact</th><th>Emirate</th><th>Applied</th><th>Status</th><th>Orders</th><th className="num">Bought</th></tr></thead>
            <tbody>
              {dealers.map((d) => (
                <tr key={d.id}>
                  <td><Link href={`/dealers/${d.id}`} className="strong">{d.storeName}</Link><div className="muted small">{d.businessType}</div></td>
                  <td>{d.contactName}<div className="muted small">{d.customer.email ?? d.customer.phone}</div></td>
                  <td>{emirateName(d.emirateCode)}</td>
                  <td className="nowrap">{day(d.createdAt)}</td>
                  <td><DealerStatusBadge status={d.status} /></td>
                  <td>{sales.get(d.customerId)?._count ?? 0}</td>
                  <td className="num">{formatPrice(sales.get(d.customerId)?._sum.total ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </section>
    </>
  );
}
