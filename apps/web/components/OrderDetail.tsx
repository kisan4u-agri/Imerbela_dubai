import type { Prisma } from "@imerbela/db";
import { emirateName, formatOrderNumber } from "@imerbela/orders";
import { packName, pick, price, type Lang } from "@/lib/format";
import { getI18n } from "@/lib/i18n";

export const orderDetailInclude = {
  items: { where: { parentId: null }, include: { components: true, variant: { include: { image: true, product: { include: { images: { take: 1, orderBy: { position: "asc" as const } } } } } } } },
} satisfies Prisma.OrderInclude;

type OrderWithItems = Prisma.OrderGetPayload<{ include: typeof orderDetailInclude }>;

const STATUS: Record<string, string> = { PENDING: "Awaiting payment", CONFIRMED: "Confirmed", SHIPPED: "Shipped", DELIVERED: "Delivered", CANCELLED: "Cancelled", RETURNED: "Returned" };
export const statusLabel = (s: string) => STATUS[s] ?? s;
export const orderDate = (d: Date, lang: Lang) => d.toLocaleDateString(lang === "ar" ? "ar-AE-u-nu-latn" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dubai" });

export async function OrderDetail({ order }: { order: OrderWithItems }) {
  const { lang, t } = await getI18n();
  const a = order.shippingAddress as Record<string, string | null>;
  return (
    <div className="panel order">
      <dl>
        <div><dt>{t("Order")}</dt><dd>{formatOrderNumber(order)}</dd></div>
        <div><dt>{t("Date")}</dt><dd>{orderDate(order.createdAt, lang)}</dd></div>
        <div><dt>{t("Status")}</dt><dd>{t(statusLabel(order.status))}</dd></div>
        <div><dt>{t("Payment")}</dt><dd>{t(order.paymentMethod === "COD" ? "Cash on Delivery" : "Bank transfer")}{order.paymentStatus === "PAID" ? ` · ${t("Paid")}` : ""}</dd></div>
      </dl>
      {order.trackingNumber && <p className="notice">{t("Tracking number")}: <b dir="ltr">{order.trackingNumber}</b>{order.courier ? ` (${order.courier})` : ""}</p>}
      <ul className="mini">
        {order.items.map((i) => {
          const img = i.variant?.image?.url ?? i.variant?.product.images[0]?.url;
          return (
            <li key={i.id}>
              {img && <img src={img} alt="" />}
              <span>{i.quantity} × {pick(lang, i.name, i.variant?.product.titleAr)}{i.variantTitle && <small>{packName(i.variantTitle, lang)}</small>}</span>
              <b>{price(i.unitPrice * i.quantity - i.discount, lang)}</b>
            </li>
          );
        })}
      </ul>
      <div className="totals">
        <p><span>{t("Subtotal")}</span><span>{price(order.subtotal, lang)}</span></p>
        {order.discount > 0 && <p><span>{t("Discount")}</span><span>−{price(order.discount, lang)}</span></p>}
        <p><span>{t("Delivery")}</span><span>{order.shippingFee ? price(order.shippingFee, lang) : t("Free")}</span></p>
        <p className="totals__total"><span>{t("Total")}</span><b>{price(order.total, lang)}</b></p>
        <p className="muted small">{t("Includes {x} VAT", { x: price(order.taxTotal, lang) })}</p>
      </div>
      <h2>{t("Delivery address")}</h2>
      <address>{[a.company, a.name, a.line1, a.line2, a.area, emirateName(a.emirateCode, lang)].filter(Boolean).map((l, i) => <span key={i}>{l}</span>)}<span dir="ltr">{a.phone ?? order.phone}</span></address>
    </div>
  );
}
