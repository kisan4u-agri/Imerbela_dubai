"use client";

import { CATEGORIES } from "@/content/products";
import { CONTACT } from "@/content/site";
import { Link, useI18n } from "./I18n";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div>
          <span className="plate"><img src="/logo.svg" alt="Imerbela" /><small>Dubai · UAE</small></span>
          <p>{t("Neem hair care and ayurvedic relief oils, now in the UAE.")}</p>
        </div>
        <nav><h2>{t("Products")}</h2>
          {CATEGORIES.map((c) => <Link key={c.slug} href={`/products?category=${c.slug}`}>{t(c.name)}</Link>)}
          <Link href="/products">{t("All products")}</Link>
        </nav>
        <nav><h2>Imerbela</h2>
          <Link href="/about">{t("About us")}</Link>
          <Link href="/#neem">{t("The story of neem")}</Link>
          <Link href="/privacy">{t("Privacy")}</Link>
        </nav>
        <nav><h2>{t("Contact")}</h2>
          <Link href="/contact">{t("Talk to us")}</Link>
          {CONTACT.email && <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>}
          {CONTACT.phone && <a href={`tel:${CONTACT.phone}`} dir="ltr">{CONTACT.phone}</a>}
        </nav>
      </div>
      <p className="wrap footer__end">{t("Orders, delivery and returns are handled by Amazon and Noon.")}</p>
    </footer>
  );
}
