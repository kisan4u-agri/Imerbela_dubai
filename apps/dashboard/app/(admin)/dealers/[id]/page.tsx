import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@imerbela/db";
import { emirateName } from "@imerbela/orders";
import { DealerStatusBadge } from "@/components/Badges";
import { Flash } from "@/components/Flash";
import { OrdersTable } from "@/components/OrdersTable";
import { dealerNoteAction, decideDealerAction } from "@/lib/actions/dealers";
import { dateTime } from "@/lib/date";

export const metadata = { title: "Dealer" };

export default async function DealerPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const id = Number((await params).id);
  const sp = await searchParams;
  const d = Number.isInteger(id) ? await prisma.dealerProfile.findUnique({ where: { id }, include: { customer: true, reviewedBy: { select: { name: true } } } }) : null;
  if (!d) notFound();
  const orders = await prisma.order.findMany({ where: { customerId: d.customerId }, orderBy: { createdAt: "desc" }, take: 20 });
  const facts: [string, React.ReactNode][] = [
    ["Contact", d.contactName],
    ["Email", d.customer.email && <a href={`mailto:${d.customer.email}`}>{d.customer.email}</a>],
    ["Phone", d.customer.phone && <a href={`tel:${d.customer.phone}`}>{d.customer.phone}</a>],
    ["Business", d.businessType],
    ["Address", [d.address, d.city, emirateName(d.emirateCode)].filter(Boolean).join(", ")],
    ["Trade licence no.", d.tradeLicenseNo],
    ["TRN", d.trn],
    ["Message", d.message],
  ];
  const approve = <button name="status" value="APPROVED" className="btn">{d.status === "SUSPENDED" ? "Reopen dealer account" : "Approve dealer"}</button>;
  return (
    <>
      <Link href="/dealers" className="small">← Dealers</Link>
      <div className="page-head"><h1>{d.storeName} <DealerStatusBadge status={d.status} /></h1><span className="muted">Applied {dateTime(d.createdAt)}</span></div>
      <Flash saved={sp.saved} error={sp.error} />
      <div className="two-col two-col--wide">
        <div>
          <section className="panel">
            <h2>Business details</h2>
            <dl className="facts">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k} style={{ display: "contents" }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <h3>Documents</h3>
            <div className="doc-links">
              {d.tradeLicenseDoc ? <a className="btn btn--outline btn--sm" href={`/dealer-docs/${d.id}/licence`} target="_blank" rel="noreferrer">Open trade licence</a> : <span className="muted small">No trade licence attached.</span>}
              {d.trnDoc && <a className="btn btn--outline btn--sm" href={`/dealer-docs/${d.id}/vat`} target="_blank" rel="noreferrer">Open VAT certificate</a>}
            </div>
          </section>
          <section className="panel"><h2>Orders</h2><OrdersTable orders={orders} /></section>
        </div>
        <div>
          <section className="panel stack">
            <h2>Decision</h2>
            {d.reviewedAt && <p className="muted small">Last decision {dateTime(d.reviewedAt)}{d.reviewedBy && ` by ${d.reviewedBy.name}`}</p>}
            {d.rejectionReason && <p className="small">Reason given: {d.rejectionReason}</p>}
            {d.status !== "APPROVED" && (
              <form action={decideDealerAction}><input type="hidden" name="id" value={d.id} />{approve}</form>
            )}
            {(d.status === "PENDING" || d.status === "APPROVED") && (
              <form action={decideDealerAction} className="stack">
                <input type="hidden" name="id" value={d.id} />
                <label className="field"><span>Reason (the dealer sees this)</span><textarea name="reason" rows={3} required /></label>
                <button name="status" value={d.status === "PENDING" ? "REJECTED" : "SUSPENDED"} className="btn btn--danger">{d.status === "PENDING" ? "Reject application" : "Suspend dealer"}</button>
              </form>
            )}
          </section>
          <section className="panel">
            <h2>Private note</h2>
            <form action={dealerNoteAction} className="stack">
              <input type="hidden" name="id" value={d.id} />
              <label className="field"><span>Only your team sees this</span><textarea name="adminNote" rows={4} defaultValue={d.adminNote ?? ""} /></label>
              <button className="btn btn--outline">Save note</button>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
