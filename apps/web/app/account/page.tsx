import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@imerbela/db";
import { emirateName, formatOrderNumber } from "@imerbela/orders";
import { orderDate, statusLabel } from "@/components/OrderDetail";
import { logoutAction } from "@/lib/actions/auth";
import { price } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export async function generateMetadata() {
  return { title: (await getI18n()).t("My account") };
}

export default async function AccountPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login");
  const [{ lang, t }, orders, addresses] = await Promise.all([
    getI18n(),
    prisma.order.findMany({ where: { customerId: customer.id }, orderBy: { createdAt: "desc" } }),
    prisma.address.findMany({ where: { customerId: customer.id }, orderBy: { isDefault: "desc" } }),
  ]);
  const d = customer.dealerProfile;
  const name = [customer.firstName, customer.lastName].filter(Boolean).join(" ");
  return (
    <div className="wrap section">
      <div className="head"><div><h1>{t("My account")}</h1><p className="muted">{name && `${name} · `}<bdi>{customer.email ?? customer.phone}</bdi></p></div><form action={logoutAction}><button className="btn btn--line">{t("Log out")}</button></form></div>
      <div className="split">
        <section>
          <h2>{t("Orders")}</h2>
          {!orders.length && <p className="muted">{t("No orders yet.")} <Link href="/products">{t("Continue shopping")}</Link></p>}
          <ul className="orders">
            {orders.map((o) => (
              <li key={o.id}><Link href={`/account/orders/${o.id}`}><b>{formatOrderNumber(o)}</b><span>{orderDate(o.createdAt, lang)}</span><span className="chip">{t(statusLabel(o.status))}</span><b>{price(o.total, lang)}</b></Link></li>
            ))}
          </ul>
        </section>
        <aside>
          <div className="panel panel--ink">
            {customer.role === "DEALER"
              ? <><h2>{d?.storeName}</h2><p>{t("You are shopping dealer packs at dealer prices.")}</p><Link href="/dealer/order" className="btn btn--gold btn--block">{t("Open the order sheet")}</Link></>
              : <><h2>{t(d ? "Dealer application" : "Run a pharmacy, salon or shop?")}</h2><p>{t(d?.status === "PENDING" ? "We are reviewing your application" : "Dealers buy by the case, with their own packs and prices.")}</p><Link href={d ? "/dealer/status" : "/dealer"} className="btn btn--gold btn--block">{t(d ? "Dealer application" : "Become a dealer")}</Link></>}
          </div>
          <h2>{t("Saved addresses")}</h2>
          {!addresses.length && <p className="muted">{t("No saved addresses yet.")}</p>}
          {addresses.map((a) => <address key={a.id}>{[a.name, a.line1, a.line2, a.area, emirateName(a.emirateCode, lang)].filter(Boolean).map((l, i) => <span key={i}>{l}</span>)}<span dir="ltr">{a.phone}</span></address>)}
        </aside>
      </div>
    </div>
  );
}
