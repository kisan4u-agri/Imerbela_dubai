import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@imerbela/db";
import { formatOrderNumber } from "@imerbela/orders";
import { OrderDetail, orderDetailInclude } from "@/components/OrderDetail";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export const metadata = { title: "Order" };

export default async function AccountOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login");
  const id = Number((await params).id);
  const order = Number.isInteger(id) ? await prisma.order.findFirst({ where: { id, customerId: customer.id }, include: orderDetailInclude }) : null;
  if (!order) notFound();
  const { t } = await getI18n();
  return (
    <div className="wrap wrap--narrow section">
      <Link href="/account">{t("Back to my account")}</Link>
      <h1>{t("Order")} {formatOrderNumber(order)}</h1>
      <OrderDetail order={order} />
    </div>
  );
}
