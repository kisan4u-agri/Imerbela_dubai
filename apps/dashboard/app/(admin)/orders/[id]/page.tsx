import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma, type OrderStatus } from "@imerbela/db";
import { emirateName, formatOrderNumber, formatPrice, NEXT_STATUSES } from "@imerbela/orders";
import { OrderStatusBadge, PaymentBadge } from "@/components/Badges";
import { Flash } from "@/components/Flash";
import { dateTime, day } from "@/lib/date";
import { changeOrderStatusAction, generateInvoiceAction, resendConfirmationAction, updateOrderDetailsAction } from "@/lib/actions/orders";

export const metadata = { title: "Order" };

const STEP: Record<OrderStatus, { label: string; cls?: string }> = {
  PENDING: { label: "Set pending" },
  CONFIRMED: { label: "Confirm order" },
  SHIPPED: { label: "Mark shipped" },
  DELIVERED: { label: "Mark delivered" },
  CANCELLED: { label: "Cancel order", cls: "btn--danger" },
  RETURNED: { label: "Mark returned", cls: "btn--danger" },
};

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const id = Number((await params).id);
  const sp = await searchParams;
  const order = Number.isInteger(id)
    ? await prisma.order.findUnique({
        where: { id },
        include: {
          items: { where: { parentId: null }, include: { components: true, variant: { select: { productId: true } } } },
          history: { orderBy: { createdAt: "desc" }, include: { admin: { select: { name: true } } } },
          emails: { orderBy: { createdAt: "desc" } },
          customer: { include: { _count: { select: { orders: true } } } },
        },
      })
    : null;
  if (!order) notFound();
  const a = order.shippingAddress as Record<string, string | null>;
  const steps = NEXT_STATUSES[order.status];
  const awaiting = order.status === "PENDING" && order.paymentMethod === "BANK_TRANSFER";
  const stepLabel = (x: OrderStatus) => (x === "CONFIRMED" ? (awaiting ? "Transfer received, confirm order" : order.status === "CANCELLED" ? "Reopen order" : STEP[x].label) : STEP[x].label);

  return (
    <>
      <Link href="/orders" className="small">← Orders</Link>
      <div className="page-head">
        <h1>Order {formatOrderNumber(order)} <OrderStatusBadge status={order.status} /> <PaymentBadge status={order.paymentStatus} /> {order.buyerType === "DEALER" && <span className="pill pill--dealer">Dealer</span>}</h1>
        <span className="muted">{dateTime(order.createdAt)}</span>
      </div>
      <Flash saved={sp.saved} error={sp.error} />

      <div className="two-col two-col--wide">
        <div>
          <section className="panel">
            <h2>Items</h2>
            <table className="table">
              <tbody>
                {order.items.map((i) => (
                  <tr key={i.id}>
                    <td>
                      {i.variant ? <Link href={`/products/${i.variant.productId}`}>{i.name}</Link> : i.name}
                      {i.variantTitle && <div className="muted small">{i.variantTitle}</div>}
                      {i.sku && <div className="muted small">SKU {i.sku}</div>}
                      {i.components.length > 0 && (
                        <ul className="components">
                          {i.components.map((c) => <li key={c.id}>{c.quantity} × {c.name} {c.variantTitle ?? ""} {c.isFree && <span className="pill pill--green">Free</span>}</li>)}
                        </ul>
                      )}
                    </td>
                    <td className="nowrap">{formatPrice(i.unitPrice)} × {i.quantity}</td>
                    <td className="num">{formatPrice(i.unitPrice * i.quantity - i.discount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="totals">
              <dt>Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd>
              {order.discount > 0 && <><dt>Discount</dt><dd>−{formatPrice(order.discount)}</dd></>}
              <dt>Shipping ({order.shippingMethod ?? "Standard"})</dt><dd>{order.shippingFee ? formatPrice(order.shippingFee) : "Free"}</dd>
              <dt className="strong">Total</dt><dd className="strong">{formatPrice(order.total)}</dd>
              <dt className="muted">VAT (included)</dt><dd className="muted">{formatPrice(order.taxTotal)}</dd>
              {order.refunded > 0 && <><dt>Refunded</dt><dd>{formatPrice(order.refunded)}</dd></>}
            </dl>
          </section>

          <section className="panel">
            <h2>Fulfilment</h2>
            {steps.length > 0 && (
              <form action={changeOrderStatusAction} className="stack">
                <input type="hidden" name="orderId" value={order.id} />
                {order.status === "CONFIRMED" && (
                  <div className="row">
                    <label className="field"><span>Tracking number</span><input name="trackingNumber" defaultValue={order.trackingNumber ?? ""} /></label>
                    <label className="field"><span>Courier</span><input name="courier" defaultValue={order.courier ?? ""} placeholder="Aramex, Emirates Post…" /></label>
                  </div>
                )}
                <label className="field"><span>Note for the history (optional)</span><input name="note" /></label>
                <label className="check"><input type="checkbox" name="notify" defaultChecked /> Email the customer when shipped</label>
                <div className="row">
                  {steps.map((x) => <button key={x} name="status" value={x} className={`btn ${STEP[x].cls ?? ""}`}>{stepLabel(x)}</button>)}
                </div>
                <p className="muted small">Cancelling or returning puts the stock back. Delivered COD orders are marked paid, and so is a bank transfer order when you confirm it.</p>
              </form>
            )}
            <h3>History</h3>
            <ul className="timeline">
              {order.history.map((h) => (
                <li key={h.id}><OrderStatusBadge status={h.status} /> <span className="muted small">{dateTime(h.createdAt)}{h.admin ? ` · ${h.admin.name}` : ""}</span>{h.note && <div className="small">{h.note}</div>}</li>
              ))}
            </ul>
          </section>
        </div>

        <div>
          <section className="panel">
            <h2>{order.buyerType === "DEALER" ? "Dealer" : "Customer"}</h2>
            {order.dealerStoreName && <p><b>{order.dealerStoreName}</b>{order.dealerTrn && <><br /><span className="muted small">TRN {order.dealerTrn}</span></>}</p>}
            {order.customer ? (
              <p><Link href={`/orders?customer=${order.customer.id}`}>{[order.customer.firstName, order.customer.lastName].filter(Boolean).join(" ") || "Customer"}</Link><br /><span className="muted small">{order.customer._count.orders} orders</span></p>
            ) : <p className="muted">Guest</p>}
            <p className="small">{order.email && <a href={`mailto:${order.email}`}>{order.email}</a>}<br />{order.phone && <a href={`tel:${order.phone}`}>{order.phone}</a>}</p>
            <h3>Shipping address</h3>
            <p className="small">{a.name}<br />{a.company && <>{a.company}<br /></>}{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.area}, {emirateName(a.emirateCode)}<br />{a.phone}</p>
            {order.customerNote && <><h3>Customer note</h3><p className="small">{order.customerNote}</p></>}
          </section>

          <section className="panel">
            <h2>Tax invoice</h2>
            {order.invoiceNumber ? (
              <>
                <p className="small">Invoice <b>{order.invoiceNumber}</b>{order.invoicedAt && <span className="muted"> · {day(order.invoicedAt)}</span>}</p>
                <a className="btn btn--outline" href={`/invoice/${order.id}`} target="_blank" rel="noreferrer">Download invoice</a>
              </>
            ) : (
              <form action={generateInvoiceAction}>
                <input type="hidden" name="orderId" value={order.id} />
                <p className="muted small">Gives this order the next invoice number from Settings.</p>
                <button className="btn btn--outline">Generate invoice</button>
              </form>
            )}
          </section>

          <section className="panel">
            <h2>Payment &amp; notes</h2>
            <p className="small">{order.paymentMethod === "COD" ? "Cash on Delivery" : order.paymentMethod === "BANK_TRANSFER" ? "Bank transfer" : "Other"}{order.paidAt && ` · paid ${day(order.paidAt)}`}</p>
            <form action={updateOrderDetailsAction} className="stack">
              <input type="hidden" name="orderId" value={order.id} />
              <label className="field"><span>Payment status</span>
                <select name="paymentStatus" defaultValue={order.paymentStatus}>
                  {["PENDING", "PAID", "FAILED", "VOIDED", "REFUNDED", "PARTIALLY_REFUNDED"].map((s) => <option key={s} value={s}>{s.toLowerCase().replace("_", " ")}</option>)}
                </select>
              </label>
              <label className="field"><span>Tracking number</span><input name="trackingNumber" defaultValue={order.trackingNumber ?? ""} /></label>
              <label className="field"><span>Courier</span><input name="courier" defaultValue={order.courier ?? ""} /></label>
              <label className="field"><span>Internal note (staff only)</span><textarea name="internalNote" rows={3} defaultValue={order.internalNote ?? ""} /></label>
              <button className="btn btn--outline">Save</button>
            </form>
          </section>

          <section className="panel">
            <h2>Emails</h2>
            {order.emails.length === 0 && <p className="muted small">No emails sent from this system yet.</p>}
            {order.emails.map((e) => <p key={e.id} className="small">{e.template.replace("_", " ")} → {e.to} · <span className={e.status === "sent" ? "" : "red"}>{e.status}</span> <span className="muted">{dateTime(e.createdAt)}</span></p>)}
            {order.email && (
              <form action={resendConfirmationAction}><input type="hidden" name="orderId" value={order.id} /><button className="link">Send order confirmation again</button></form>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
