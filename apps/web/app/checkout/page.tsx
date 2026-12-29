import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@imerbela/db";
import { EMIRATES, paymentMethodsFor } from "@imerbela/orders";
import { CheckoutForm } from "@/components/CheckoutForm";
import { Summary } from "@/components/Summary";
import { getCartSummary } from "@/lib/cart";
import { packName, pick, price } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Checkout") };
}

export default async function CheckoutPage() {
  const [{ lang, t }, { summary, settings, buyer }, customer] = await Promise.all([getI18n(), getCartSummary(), getCustomer()]);
  if (!summary.lines.length || summary.hasUnavailable) redirect("/cart");
  const saved = customer ? await prisma.address.findFirst({ where: { customerId: customer.id }, orderBy: [{ isDefault: "desc" }, { id: "desc" }] }) : null;
  const shop = buyer === "DEALER" ? customer?.dealerProfile : null;
  const address = saved ?? (shop ? { name: shop.contactName, line1: shop.address ?? "", line2: null, area: shop.city ?? "", emirateCode: shop.emirateCode ?? "" } : { name: [customer?.firstName, customer?.lastName].filter(Boolean).join(" ") });
  return (
    <div className="wrap section">
      <h1>{t("Checkout")}</h1>
      {!customer && <p className="muted">{t("Have an account?")} <Link href="/account/login?next=/checkout">{t("Sign in")}</Link></p>}
      <div className="split">
        <CheckoutForm
          emirates={EMIRATES.map((e) => ({ code: e.code, name: pick(lang, e.name, e.nameAr) }))}
          defaults={{ email: customer?.email ?? "", phone: saved?.phone ?? customer?.phone ?? "", address }}
          loggedIn={!!customer}
          methods={paymentMethodsFor(buyer, settings)}
        />
        <aside className="panel">
          <h2>{t("Order summary")}</h2>
          <ul className="mini">
            {summary.lines.map((l) => (
              <li key={l.variantId}>{l.image && <img src={l.image} alt="" />}<span>{l.quantity} × {pick(lang, l.title, l.titleAr)}{l.variantTitle && <small>{packName(l.variantTitle, lang)}</small>}</span><b>{price(l.lineTotal, lang)}</b></li>
            ))}
          </ul>
          <Summary summary={summary} />
        </aside>
      </div>
    </div>
  );
}
