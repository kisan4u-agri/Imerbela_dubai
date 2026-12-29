import Link from "next/link";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Dealers") };
}

export default async function DealerPage() {
  const [{ t }, customer] = await Promise.all([getI18n(), getCustomer()]);
  const cta = customer?.role === "DEALER" ? { href: "/dealer/order", label: "Open the order sheet" } : customer?.dealerProfile ? { href: "/dealer/status", label: "Dealer application" } : { href: "/dealer/apply", label: "Apply for a dealer account" };
  const points = [["Your own packs", "Cases, boxes and cartons made for shelves, with a price per piece."], ["One order sheet", "Every dealer pack on one page. Type quantities and add them all at once."], ["VAT invoices", "Your TRN is printed on every invoice."]];
  const steps = [["Sign in", "Use your email or mobile number."], ["Send your business details", "Shop name, emirate and trade licence."], ["Start ordering", "Once we approve you, dealer packs and prices appear when you sign in."]];
  return (
    <>
      <section className="trade">
        <div className="wrap">
          <div>
            <p>{t("For pharmacies, salons and shops")}</p>
            <h1>{t("Stock Imerbela at dealer prices")}</h1>
            <p>{t("Buy by the case, with packs and prices customers never see.")}</p>
            <Link href={cta.href} className="btn btn--gold">{t(cta.label)}</Link>
            {!customer && <p className="small">{t("Already a dealer?")} <Link href="/account/login?next=/dealer/order">{t("Sign in")}</Link></p>}
          </div>
          <img src="/media/products/red-heat-20-x6-cut.webp" alt="" />
        </div>
      </section>
      <section className="wrap section points">{points.map(([h, p]) => <div key={h}><h2>{t(h)}</h2><p className="muted">{t(p)}</p></div>)}</section>
      <section className="wrap section">
        <h2>{t("How it works")}</h2>
        <ol className="steps">{steps.map(([h, p]) => <li key={h}><h3>{t(h)}</h3><p className="muted">{t(p)}</p></li>)}</ol>
        <Link href={cta.href} className="btn btn--gold">{t(cta.label)}</Link>
      </section>
    </>
  );
}
