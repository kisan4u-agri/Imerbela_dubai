const ORDER: Record<string, string> = { PENDING: "grey", CONFIRMED: "blue", SHIPPED: "amber", DELIVERED: "green", CANCELLED: "red", RETURNED: "red" };
const PAY: Record<string, string> = { PENDING: "amber", PAID: "green", FAILED: "red", VOIDED: "grey", REFUNDED: "grey", PARTIALLY_REFUNDED: "grey" };
const PRODUCT: Record<string, string> = { ACTIVE: "green", DRAFT: "grey", ARCHIVED: "red" };

const DEALER: Record<string, string> = { PENDING: "amber", APPROVED: "green", REJECTED: "red", SUSPENDED: "grey" };
const AUDIENCE: Record<string, [string, string]> = { BOTH: ["Everyone", "grey"], CUSTOMER_ONLY: ["Customers only", "blue"], DEALER_ONLY: ["Dealers only", "dealer"] };

const label = (s: string) => s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, " ");

export const OrderStatusBadge = ({ status }: { status: string }) => <span className={`pill pill--${ORDER[status] ?? "grey"}`}>{label(status)}</span>;
export const PaymentBadge = ({ status }: { status: string }) => <span className={`pill pill--${PAY[status] ?? "grey"}`}>{label(status)}</span>;
export const ProductStatusBadge = ({ status }: { status: string }) => <span className={`pill pill--${PRODUCT[status] ?? "grey"}`}>{label(status)}</span>;
export const StockBadge = ({ qty }: { qty: number }) =>
  qty === Infinity ? <span className="pill pill--grey">Not tracked</span> : <span className={`pill pill--${qty <= 0 ? "red" : qty < 10 ? "amber" : "green"}`}>{qty} in stock</span>;
export const DealerStatusBadge = ({ status }: { status: string }) => <span className={`pill pill--${DEALER[status] ?? "grey"}`}>{status === "PENDING" ? "Waiting for review" : label(status)}</span>;
export const AudienceBadge = ({ audience }: { audience: string }) => <span className={`pill pill--${AUDIENCE[audience]?.[1] ?? "grey"}`}>{AUDIENCE[audience]?.[0] ?? audience}</span>;
