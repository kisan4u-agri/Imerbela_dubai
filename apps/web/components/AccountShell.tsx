import Link from "next/link";
import { prisma } from "@imerbela/db";
import { CONTENT_PAGES, getSettings } from "@imerbela/orders";
import { ACTIVE } from "@/lib/account";
import { logoutAction } from "@/lib/actions/auth";
import { setLangAction } from "@/lib/actions/lang";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";
import { getWishlist } from "@/lib/wishlist";
import { BoxIcon, ChevronRight, GlobeIcon, HeartIcon, HomeIcon, PhoneIcon, PinIcon, SheetIcon, StoreIcon, UserIcon } from "./Icons";

export type AccountTab = "overview" | "orders" | "wishlist" | "addresses" | "profile";

/** Language, contact and policies. Shared by the side menu, the phone page and the guest page. */
export async function SettingsRows() {
  const { lang, t } = await getI18n();
  return (
    <div className="rows">
      <form action={setLangAction}>
        <button name="lang" value={lang === "ar" ? "en" : "ar"}><GlobeIcon size={19} /><span>{t("Language")}</span><small>{lang === "ar" ? "العربية" : "English"}</small><ChevronRight size={16} /></button>
      </form>
      <Link href="/contact"><PhoneIcon size={19} /><span>{t("Talk to us")}</span><ChevronRight size={16} /></Link>
      <details>
        <summary><SheetIcon size={19} /><span>{t("Policies")}</span><ChevronRight size={16} /></summary>
        {CONTENT_PAGES.map((p) => <Link key={p.slug} href={`/policies/${p.slug}`}>{t(p.title)}</Link>)}
      </details>
    </div>
  );
}

export async function LogoutButton() {
  const { t } = await getI18n();
  return <form action={logoutAction}><button className="logout">{t("Log out")}</button></form>;
}

/** Side menu on desktop, laid out like the kisan4u account page. Phones get shortcuts on the account page and the back button instead. */
export async function AccountShell({ active, children }: { active: AccountTab; children: React.ReactNode }) {
  const [{ t }, customer, wish] = await Promise.all([getI18n(), getCustomer(), getWishlist()]);
  if (!customer) return <div className="wrap section">{children}</div>;
  const [orders, addresses] = await Promise.all([prisma.order.count({ where: { customerId: customer.id, status: { in: [...ACTIVE] } } }), prisma.address.count({ where: { customerId: customer.id } })]);
  const link = (tab: AccountTab, href: string, icon: React.ReactNode, label: string, value?: string | number) => (
    <Link href={href} aria-current={tab === active ? "page" : undefined}>{icon}<span>{t(label)}</span>{value !== undefined && <small>{value}</small>}</Link>
  );
  const dealer = customer.role === "DEALER";
  return (
    <div className="wrap section account">
      <aside className="only-desktop side">
        <nav aria-label={t("My account")}>
          {link("overview", "/account", <HomeIcon size={19} />, "Overview")}
          <h2>{t("Shopping")}</h2>
          {link("orders", "/account/orders", <BoxIcon size={19} />, "My orders", t("{n} active", { n: orders }))}
          {link("wishlist", "/wishlist", <HeartIcon size={19} />, "Wishlist", wish.length)}
          {link("addresses", "/account/addresses", <PinIcon size={19} />, "Saved addresses", addresses)}
          <h2>{t("Dealer")}</h2>
          {dealer
            ? <Link href="/dealer/order"><SheetIcon size={19} /><span>{t("Order sheet")}</span></Link>
            : <Link href={customer.dealerProfile ? "/dealer/status" : "/dealer"}><StoreIcon size={19} /><span>{t(customer.dealerProfile ? "Dealer application" : "Become a dealer")}</span></Link>}
          <h2>{t("Settings")}</h2>
          {link("profile", "/account/profile", <UserIcon size={19} />, "Profile")}
        </nav>
        <SettingsRows />
        <LogoutButton />
      </aside>
      <div className="account__main">{children}</div>
    </div>
  );
}

/** Call and WhatsApp when the shop has a number in Settings, the contact form when it hasn't. */
export async function HelpStrip() {
  const [{ t }, { store }] = await Promise.all([getI18n(), getSettings()]);
  const wa = store.whatsapp.replace(/\D/g, "");
  return (
    <section className="acard help">
      <div><h2>{t("Need help with an order?")}</h2><p className="muted">{t("Our team is happy to help.")}</p></div>
      <div>
        {store.phone && <a className="btn" href={`tel:${store.phone}`}>{t("Call us")}</a>}
        {wa && <a className="btn btn--line" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">WhatsApp</a>}
        {!store.phone && !wa && <Link className="btn" href="/contact">{t("Talk to us")}</Link>}
      </div>
    </section>
  );
}
