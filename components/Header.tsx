"use client";

import { Suspense } from "react";
import { CATEGORIES } from "@/content/products";
import { STORES } from "@/content/site";
import { Link, useI18n } from "./I18n";
import { GridIcon, MenuIcon, PhoneIcon, PinIcon, SearchIcon } from "./Icons";
import { LangSwitch } from "./LangSwitch";
import { Sheet } from "./Sheet";

export function Header() {
  const { t, to } = useI18n();
  const links = [
    ...CATEGORIES.map((c) => ({ href: `/products?category=${c.slug}`, label: c.name })),
    { href: "/products", label: "All products" },
    { href: "/#neem", label: "The story of neem" },
    ...(STORES.length ? [{ href: "/#stores", label: "Stores" }] : []),
    { href: "/about", label: "About us" },
    { href: "/contact", label: "Contact" },
  ];
  const nav = links.map((l) => <Link key={l.href} href={l.href}>{t(l.label)}</Link>);
  return (
    <>
      <p className="topbar">Imerbela Dubai <span aria-hidden>•</span> {t("Available on Amazon and Noon")}</p>
      <header className="header">
        <div className="wrap header__row">
          <div className="header__side">
            <Suspense>
              <Sheet kind="menu" label={t("Menu")} icon={<MenuIcon size={24} />}><nav className="menu">{nav}</nav><LangSwitch /></Sheet>
              <Sheet kind="search" label={t("Search")} icon={<SearchIcon size={22} />}>
                <form action={to("/products/")} className="search" role="search">
                  <input name="q" type="search" aria-label={t("Search")} placeholder={t("Search shampoo, pain relief oil…")} autoFocus />
                  <button className="btn btn--gold">{t("Search")}</button>
                </form>
              </Sheet>
            </Suspense>
          </div>
          <Link href="/" className="plate"><img src="/logo.svg" alt="Imerbela" /><small>Dubai · UAE</small></Link>
          <div className="header__side header__side--end">
            <Link href="/products" className="iconlink only-desktop"><GridIcon size={22} /><span>{t("Products")}</span></Link>
            {STORES.length > 0 && <Link href="/#stores" className="iconlink only-desktop"><PinIcon size={22} /><span>{t("Stores")}</span></Link>}
            <Link href="/contact" className="iconlink only-desktop"><PhoneIcon size={22} /><span>{t("Contact")}</span></Link>
            <LangSwitch />
          </div>
        </div>
        <nav className="only-desktop header__nav" aria-label={t("Main")}>{nav}</nav>
      </header>
    </>
  );
}
