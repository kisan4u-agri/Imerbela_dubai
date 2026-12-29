import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@imerbela/db";
import { checkOrderKey, formatOrderNumber, getSettings } from "@imerbela/orders";
import { OrderDetail, orderDetailInclude } from "@/components/OrderDetail";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export const metadata = { title: "Order confirmation", robots: { index: false }, referrer: "no-referrer" as const };

/** Confirmation page. Opened with the signed key from checkout/email, or by the signed-in owner. */
export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ key?: string | string[] }> }) {
  const id = Number((await params).id);
  const { key } = await searchParams;
  const order = Number.isInteger(id) ? await prisma.order.findUnique({ where: { id }, include: orderDetailInclude }) : null;
  const customer = await getCustomer();
  if (!order || !(checkOrderKey(order.id, typeof key === "string" ? key : null) || (customer && order.customerId === customer.id))) notFound();
  const [{ t }, { payments }] = await Promise.all([getI18n(), getSettings()]);
  const n = formatOrderNumber(order);
  const waiting = order.status === "PENDING";
  return (
    <div className="wrap wrap--narrow section">
      <div className="thanks">
        <h1>{t(waiting ? "Waiting for your transfer" : "Thank you for your order")}</h1>
        <p>{t(waiting ? "Transfer the total and use {n} as the reference." : "Order {n} is confirmed.", { n })}</p>
        {waiting && payments.bankDetails && <pre>{payments.bankDetails}</pre>}
      </div>
      <OrderDetail order={order} />
      <Link href="/products" className="btn">{t("Continue shopping")}</Link>
    </div>
  );
}
