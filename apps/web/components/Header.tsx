import Link from "next/link";
import { freeShippingFrom } from "@imerbela/orders";
import { getCartSummary } from "@/lib/cart";
import { getCategories } from "@/lib/catalog";
import { pick, price } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { BagIcon, SearchIcon, UserIcon } from "./Icons";
import { LangSwitch } from "./LangSwitch";

/** Desktop and phone have their own header; CSS shows one of them (.only-desktop / .only-mobile). */
export async function Header() {
  const [{ lang, t }, { settings, buyer, summary }] = await Promise.all([getI18n(), getCartSummary()]);
  const categories = await getCategories(buyer);
  const dealer = buyer === "DEALER";
  const free = t("Free delivery above {x}", { x: price(freeShippingFrom(buyer, settings), lang) });
  const search = (
    <form action="/products" className="search" role="search">
      <SearchIcon size={18} />
      <input name="q" type="search" aria-label={t("Search")} placeholder={t("Search shampoo, pain relief oil…")} />
    </form>
  );
  return (
    <>
      <header className="only-desktop dh">
        <div className="dh__top">
          <div className="wrap">
            <p>{free}</p>
            <nav>
              {dealer ? <span className="dh__dealer">{t("Dealer account")}</span> : <Link href="/dealer">{t("Become a dealer")}</Link>}
              <LangSwitch />
            </nav>
          </div>
        </div>
        <div className="wrap dh__bar">
          <Link href="/" className="logo"><img src="/imerbela-logo.webp" alt="Imerbela" /></Link>
          <nav className="dh__nav" aria-label={t("Main")}>
            {dealer && <Link href="/dealer/order">{t("Order sheet")}</Link>}
            {categories.map((c) => <Link key={c.id} href={`/products?category=${c.slug}`}>{pick(lang, c.name, c.nameAr)}</Link>)}
            <Link href="/products">{t("All products")}</Link>
          </nav>
          {search}
          <div className="dh__icons">
            <Link href="/account" aria-label={t("Account")}><UserIcon /></Link>
            <Link href="/cart" aria-label={t("Cart")} className="bag"><BagIcon />{summary.itemCount > 0 && <b>{summary.itemCount}</b>}</Link>
          </div>
        </div>
      </header>

      <header className="only-mobile mh">
        <div className="mh__row">
          <Link href="/" className="logo"><img src="/imerbela-logo.webp" alt="Imerbela" /></Link>
          {dealer && <span className="mh__dealer">{t("Dealer")}</span>}
          <LangSwitch />
        </div>
        {search}
      </header>
    </>
  );
}
