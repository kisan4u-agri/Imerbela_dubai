import Link from "next/link";
import { formatOrderNumber } from "@imerbela/orders";
import type { AccountOrder } from "@/lib/account";
import { packName, pick, price, type Lang } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { BoxIcon } from "./Icons";
import { orderDate, statusLabel } from "./OrderDetail";

const STEPS = ["Placed", "Confirmed", "Shipped", "Delivered"];
const STEP: Record<string, number> = { PENDING: 0, CONFIRMED: 1, SHIPPED: 2, DELIVERED: 3 };

function first(o: AccountOrder, lang: Lang) {
  const i = o.items[0];
  if (!i) return { name: formatOrderNumber(o), image: undefined, more: 0 };
  return { name: [pick(lang, i.name, i.variant?.product.titleAr), i.variantTitle && packName(i.variantTitle, lang)].filter(Boolean).join(" · ") + ` × ${i.quantity}`, image: i.variant?.image?.url ?? i.variant?.product.images[0]?.url, more: o.items.length - 1 };
}
const Thumb = ({ src }: { src?: string }) => <span className="thumb">{src ? <img src={src} alt="" loading="lazy" /> : <BoxIcon size={24} />}</span>;

export async function LatestOrder({ order }: { order: AccountOrder }) {
  const { lang, t } = await getI18n();
  const { name, image, more } = first(order, lang);
  const step = STEP[order.status];
  return (
    <section className="acard latest">
      <header><h2>{t("Latest order")}</h2><Link href="/account/orders">{t("All orders")}</Link></header>
      <div className="latest__item">
        <Thumb src={image} />
        <div>
          <b>{name}</b>{more > 0 && <span className="muted small"> {t("+ {n} more", { n: more })}</span>}
          <p className="muted small">{formatOrderNumber(order)} · {price(order.total, lang)} · {orderDate(order.createdAt, lang)}</p>
          {step === undefined || step === 0 ? <span className="chip">{t(statusLabel(order.status))}</span> : null}
        </div>
      </div>
      {step !== undefined && (
        <ol className="track" aria-label={t("Order progress")}>
          {STEPS.map((s, i) => <li key={s} className={i <= step ? "on" : ""} aria-current={i === step ? "step" : undefined}>{t(s)}</li>)}
        </ol>
      )}
      <Link href={`/account/orders/${order.id}`} className="btn btn--gold">{t("View order details")}</Link>
    </section>
  );
}

export async function OrderList({ orders }: { orders: AccountOrder[] }) {
  const { lang, t } = await getI18n();
  return (
    <ul className="olist">
      {orders.map((o) => {
        const { name, image, more } = first(o, lang);
        return (
          <li key={o.id}>
            <Link href={`/account/orders/${o.id}`}>
              <Thumb src={image} />
              <span><b>{name}</b><small>{formatOrderNumber(o)} · {orderDate(o.createdAt, lang)}{more > 0 && ` · ${t("+ {n} more", { n: more })}`}</small></span>
              <b>{price(o.total, lang)}</b>
              <span className="chip">{t(statusLabel(o.status))}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
