import Link from "next/link";
import { redirect } from "next/navigation";
import { OrderList } from "@/components/AccountOrders";
import { AccountShell } from "@/components/AccountShell";
import { listOrders } from "@/lib/account";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export async function generateMetadata() {
  return { title: (await getI18n()).t("My orders") };
}

export default async function OrdersPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login?next=/account/orders");
  const [{ t }, orders] = await Promise.all([getI18n(), listOrders(customer.id)]);
  return (
    <AccountShell active="orders">
      <h1>{t("My orders")}</h1>
      {orders.length ? <section className="acard"><OrderList orders={orders} /></section> : <div className="empty"><p>{t("No orders yet.")}</p><Link href="/products" className="btn btn--gold">{t("Shop now")}</Link></div>}
    </AccountShell>
  );
}
