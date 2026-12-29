import { redirect } from "next/navigation";
import { purchasableQty } from "@imerbela/orders";
import { OrderSheet } from "@/components/OrderSheet";
import { listProducts } from "@/lib/catalog";
import { pick } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Order sheet") };
}

export default async function OrderSheetPage() {
  const customer = await getCustomer();
  if (!customer) redirect("/account/login?next=/dealer/order");
  if (customer.role !== "DEALER") redirect(customer.dealerProfile ? "/dealer/status" : "/dealer");
  const [{ lang, t }, products] = await Promise.all([getI18n(), listProducts("DEALER")]);
  const rows = products.flatMap((p) => p.variants.map((v) => ({ id: v.id, title: pick(lang, p.title, p.titleAr), image: p.images[0]?.url ?? null, pack: v.title, price: v.price, units: v.unitsPerPack, min: v.minOrderQty, max: purchasableQty(v, "DEALER") })));
  return (
    <div className="wrap section">
      <h1>{t("Order sheet")}</h1>
      <p className="muted">{t("Type the packs you need, then add them all to your cart.")}</p>
      <OrderSheet rows={rows} />
    </div>
  );
}
