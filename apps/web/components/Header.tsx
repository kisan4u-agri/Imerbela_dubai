import Link from "next/link";
import { Suspense } from "react";
import { freeShippingFrom } from "@imerbela/orders";
import { getCartSummary } from "@/lib/cart";
import { getCategories } from "@/lib/catalog";
import { pick, price } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getWishlist } from "@/lib/wishlist";
import { BagIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "./Icons";
import { LangSwitch } from "./LangSwitch";
import { Sheet } from "./Sheet";

/** Menu and search, the gold logo plate in the middle, account, wishlist and bag. Desktop adds a row of links below. */
export async function Header() {
  const [{ lang, t }, { settings, buyer, summary }, wish] = await Promise.all([getI18n(), getCartSummary(), getWishlist()]);
  const categories = await getCategories(buyer);
  const dealer = buyer === "DEALER";
  const links = [
    ...(dealer ? [{ href: "/dealer/order", label: t("Order sheet") }] : []),
    ...categories.map((c) => ({ href: `/products?category=${c.slug}`, label: pick(lang, c.name, c.nameAr) })),
    { href: "/products", label: t("All products") },
    { href: "/#neem", label: t("The story of neem") },
    { href: "/#stores", label: t("Stores") },
    { href: "/policies/about", label: t("About us") },
  ];
  return (
    <>
      <p className="topbar">{dealer ? t("Dealer account") : "Imerbela Dubai"} <span aria-hidden>•</span> {t("Free delivery above {x}", { x: price(freeShippingFrom(buyer, settings), lang) })}</p>
      <header className="header">
        <div className="wrap header__row">
          <div className="header__side">
            <Suspense>
              <Sheet kind="menu" label={t("Menu")} icon={<MenuIcon size={24} />}>
                <nav className="menu">
                  {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
                  <hr />
                  <Link href="/account">{t("My account")}</Link>
                  <Link href="/wishlist">{t("Wishlist")}</Link>
                  {!dealer && <Link href="/dealer">{t("Become a dealer")}</Link>}
                  <Link href="/contact">{t("Contact")}</Link>
                </nav>
                <LangSwitch />
              </Sheet>
              <Sheet kind="search" label={t("Search")} icon={<SearchIcon size={22} />}>
                <form action="/products" className="search" role="search">
                  <input name="q" type="search" aria-label={t("Search")} placeholder={t("Search shampoo, pain relief oil…")} autoFocus />
                  <button className="btn btn--gold">{t("Search")}</button>
                </form>
              </Sheet>
            </Suspense>
            <span className="only-desktop"><LangSwitch /></span>
          </div>
          <Link href="/" className="plate"><img src="/logo.svg" alt="Imerbela" /><small>Dubai · UAE</small></Link>
          <div className="header__side header__side--end">
            <Link href="/account" className="iconlink"><UserIcon /><span className="iconlink__word">{t("Account")}</span></Link>
            <Link href="/wishlist" className="iconlink" aria-label={t("Wishlist")}><span className="bag"><HeartIcon size={22} />{wish.length > 0 && <b>{wish.length}</b>}</span></Link>
            <Link href="/cart" className="iconlink"><BagIcon /><span aria-label={`${t("Bag")}: ${summary.itemCount}`}>{price(summary.subtotal, lang)} ({summary.itemCount})</span></Link>
          </div>
        </div>
        <nav className="only-desktop header__nav" aria-label={t("Main")}>
          {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          {!dealer && <Link href="/dealer">{t("Dealers")}</Link>}
        </nav>
      </header>
    </>
  );
}
