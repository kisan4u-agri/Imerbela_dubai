import Link from "next/link";
import { emirateName, formatOrderNumber, formatPrice } from "@imerbela/orders";
import { dateTime } from "@/lib/date";
import { OrderStatusBadge, PaymentBadge } from "./Badges";

type Row = {
  id: number; orderNumber: number; orderPrefix: string | null; createdAt: Date; status: string; paymentStatus: string;
  paymentMethod: string; total: number; email: string | null; phone: string | null; buyerType: string; dealerStoreName: string | null; shippingAddress: unknown;
};

export function OrdersTable({ orders }: { orders: Row[] }) {
  if (!orders.length) return <p className="muted">No orders found.</p>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Order</th><th>Date</th><th>Buyer</th><th>Payment</th><th>Status</th><th className="num">Total</th></tr></thead>
        <tbody>
          {orders.map((o) => {
            const a = o.shippingAddress as { name?: string; emirateCode?: string };
            return (
              <tr key={o.id}>
                <td><Link href={`/orders/${o.id}`} className="strong">{formatOrderNumber(o)}</Link></td>
                <td className="nowrap">{dateTime(o.createdAt)}</td>
                <td>{o.dealerStoreName ?? a?.name ?? o.email} {o.buyerType === "DEALER" && <span className="pill pill--dealer">Dealer</span>}<div className="muted small">{emirateName(a?.emirateCode)}</div></td>
                <td>{o.paymentMethod === "COD" ? "COD" : o.paymentMethod === "BANK_TRANSFER" ? "Bank transfer" : "Other"} <PaymentBadge status={o.paymentStatus} /></td>
                <td><OrderStatusBadge status={o.status} /></td>
                <td className="num">{formatPrice(o.total)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
