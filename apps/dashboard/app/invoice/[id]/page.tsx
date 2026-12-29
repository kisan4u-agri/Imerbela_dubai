import { notFound } from "next/navigation";
import { prisma } from "@imerbela/db";
import { amountInWords, emirateName, formatOrderNumber, formatPrice, getSettings, vatInside } from "@imerbela/orders";
import { day } from "@/lib/date";
import { requireAdmin } from "@/lib/session";
import { PrintButton } from "./PrintButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tax invoice" };

/** UAE tax invoice: both TRNs, value before VAT, VAT rate and amount per line, total in AED. */
export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  const [order, s] = await Promise.all([
    Number.isInteger(id) ? prisma.order.findUnique({ where: { id }, include: { items: { where: { parentId: null }, orderBy: { id: "asc" }, include: { components: true } } } }) : null,
    getSettings(),
  ]);
  if (!order) notFound();
  if (!order.invoiceNumber) return <main className="invoice-missing"><p>No invoice yet. Use “Generate invoice” on the order page first.</p></main>;

  const a = order.shippingAddress as Record<string, string | null>;
  const row = (key: number, name: string, variant: string | null, includes: string, qty: number, unit: number, gross: number, rate: number) => ({ key, name, variant, includes, qty, unit, gross, rate, vat: vatInside(gross, rate) });
  const rows = order.items.map((i) =>
    row(i.id, i.name, i.variantTitle, i.components.map((c) => `${c.quantity} × ${c.name}${c.variantTitle ? ` (${c.variantTitle})` : ""}`).join(", "), i.quantity, i.unitPrice, i.unitPrice * i.quantity - i.discount, Number(i.vatRate)),
  );
  if (order.shippingFee > 0) rows.push(row(-1, order.shippingMethod ?? s.shipping.label, null, "", 1, order.shippingFee, order.shippingFee, s.vat.rate));
  const gross = rows.reduce((t, r) => t + r.gross, 0);
  const vat = rows.reduce((t, r) => t + r.vat, 0);
  const paid = order.paymentStatus === "PAID";

  return (
    <main className="invoice">
      <PrintButton />
      <header className="inv-title">TAX INVOICE</header>
      <div className="inv-grid">
        <div>
          <h3>Seller</h3>
          <p><b>{s.invoice.legalName || s.store.name}</b><br />{(s.invoice.address || s.store.address).split("\n").map((l, n) => <span key={n}>{l}<br /></span>)}TRN: {s.vat.trn || "not set"}</p>
        </div>
        <dl className="inv-ids">
          <dt>Invoice no.</dt><dd>{order.invoiceNumber}</dd>
          <dt>Invoice date</dt><dd>{day(order.invoicedAt ?? order.createdAt)}</dd>
          <dt>Order no.</dt><dd>{formatOrderNumber(order)}</dd>
          <dt>Order date</dt><dd>{day(order.createdAt)}</dd>
        </dl>
      </div>
      <div className="inv-grid">
        <div>
          <h3>Bill and deliver to</h3>
          <p>{order.dealerStoreName && <><b>{order.dealerStoreName}</b><br /></>}{a.name}<br />{[a.line1, a.line2].filter(Boolean).join(", ")}<br />{[a.area, emirateName(a.emirateCode), "United Arab Emirates"].filter(Boolean).join(", ")}<br />{a.phone ?? order.phone}{order.dealerTrn && <><br />TRN: {order.dealerTrn}</>}</p>
        </div>
      </div>
      <table className="inv-table">
        <thead><tr><th>No.</th><th>Description</th><th className="r">Qty</th><th className="r">Unit price (incl. VAT)</th><th className="r">Value before VAT</th><th className="r">VAT %</th><th className="r">VAT</th><th className="r">Total</th></tr></thead>
        <tbody>
          {rows.map((r, n) => (
            <tr key={r.key}>
              <td>{n + 1}</td>
              <td>{r.name}{r.variant && <div className="sub">{r.variant}</div>}{r.includes && <div className="sub">Includes: {r.includes}</div>}</td>
              <td className="r">{r.qty}</td><td className="r">{formatPrice(r.unit)}</td><td className="r">{formatPrice(r.gross - r.vat)}</td><td className="r">{r.rate}%</td><td className="r">{formatPrice(r.vat)}</td><td className="r">{formatPrice(r.gross)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="inv-grid">
        <div>
          <h3>Total in words</h3><p>{amountInWords(gross)}</p>
          <p>Payment: {order.paymentMethod === "COD" ? "Cash on Delivery" : order.paymentMethod === "BANK_TRANSFER" ? "Bank transfer" : "Other"} ({paid ? "paid" : "not paid yet"})</p>
        </div>
        <dl className="inv-totals">
          <dt>Total before VAT</dt><dd>{formatPrice(gross - vat)}</dd>
          <dt>VAT</dt><dd>{formatPrice(vat)}</dd>
          <dt className="b">Total payable</dt><dd className="b">{formatPrice(gross)}</dd>
        </dl>
      </div>
      {(s.invoice.footer || s.store.email || s.store.phone) && <footer className="inv-foot">{s.invoice.footer && <p className="note">{s.invoice.footer}</p>}<p className="contact">{[s.store.name, s.store.email, s.store.phone].filter(Boolean).join(" · ")}</p></footer>}
    </main>
  );
}
