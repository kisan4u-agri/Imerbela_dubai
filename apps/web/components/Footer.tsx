import Link from "next/link";
import { getSettings } from "@imerbela/orders";
import { getCategories } from "@/lib/catalog";
import { pick } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getBuyer } from "@/lib/session";

export async function Footer() {
  const [{ lang, t }, { store }, buyer] = await Promise.all([getI18n(), getSettings(), getBuyer()]);
  const categories = await getCategories(buyer);
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div>
          <span className="plate"><img src="/logo.svg" alt="Imerbela" /><small>Dubai · UAE</small></span>
          <p>{t("Neem hair care and ayurvedic relief oils, now in the UAE.")}</p>
          {store.email && <a href={`mailto:${store.email}`}>{store.email}</a>}
          {store.phone && <a href={`tel:${store.phone}`} dir="ltr">{store.phone}</a>}
        </div>
        <nav><h2>{t("Shop")}</h2>
          {categories.map((c) => <Link key={c.id} href={`/products?category=${c.slug}`}>{pick(lang, c.name, c.nameAr)}</Link>)}
          <Link href="/products">{t("All products")}</Link>
        </nav>
        <nav><h2>{t("Help")}</h2>
          <Link href="/contact">{t("Contact")}</Link>
          <Link href="/policies/shipping-policy">{t("Shipping Policy")}</Link>
          <Link href="/policies/refund-policy">{t("Refund Policy")}</Link>
        </nav>
        <nav><h2>Imerbela</h2>
          <Link href="/policies/about">{t("About us")}</Link>
          <Link href="/dealer">{t("Dealers")}</Link>
          <Link href="/policies/privacy-policy">{t("Privacy Policy")}</Link>
          <Link href="/policies/terms-of-service">{t("Terms of Service")}</Link>
        </nav>
      </div>
      <p className="wrap footer__end">{t("Prices include 5% VAT")} · {t("Cash on delivery across the UAE")}</p>
    </footer>
  );
}
