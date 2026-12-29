import Link from "next/link";
import { prisma } from "@imerbela/db";
import { emirateName } from "@imerbela/orders";
import { LatestOrder, OrderList } from "@/components/AccountOrders";
import { AccountShell, HelpStrip, LogoutButton, SettingsRows } from "@/components/AccountShell";
import { BoxIcon, HeartIcon, PinIcon, SheetIcon, StoreIcon, UserIcon } from "@/components/Icons";
import { ACTIVE, initials, listOrders, maskPhone } from "@/lib/account";
import { getI18n } from "@/lib/i18n";
import { getCustomer } from "@/lib/session";
import { getWishlist } from "@/lib/wishlist";

export async function generateMetadata() {
  return { title: (await getI18n()).t("My account") };
}

/** Laid out like the kisan4u account page, without its wallet, coupons, wall and associate parts. */
export default async function AccountPage() {
  const [customer, { lang, t }, wish] = await Promise.all([getCustomer(), getI18n(), getWishlist()]);
  if (!customer) {
    return (
      <div className="wrap section guest">
        <section className="hello">
          <span className="avatar"><UserIcon size={28} /></span>
          <div><h1>{t("Browsing as guest")}</h1><p className="acts"><Link href="/account/login" className="btn btn--gold">{t("Sign in")}</Link><Link href="/account/register" className="btn btn--line">{t("Create account")}</Link></p></div>
        </section>
        <section><h2>{t("Settings and help")}</h2><SettingsRows /></section>
      </div>
    );
  }
  const where = { customerId: customer.id };
  const [recent, active, total, addresses] = await Promise.all([
    listOrders(customer.id, 5), prisma.order.count({ where: { ...where, status: { in: [...ACTIVE] } } }), prisma.order.count({ where }), prisma.address.count({ where }),
  ]);
  const d = customer.dealerProfile;
  const dealer = customer.role === "DEALER";
  const name = [customer.firstName, customer.lastName].filter(Boolean).join(" ") || (dealer && d?.storeName) || t("My account");
  const contact = [maskPhone(customer.phone) ?? customer.email, dealer && d && emirateName(d.emirateCode, lang)].filter(Boolean).join(" · ");
  const applied = d && { PENDING: "We are reviewing your application", REJECTED: "Your application was not approved", SUSPENDED: "Your dealer account is on hold", APPROVED: "Dealer application" }[d.status];

  return (
    <AccountShell active="overview">
      <h1 className="sr">{t("My account")}</h1>
      <section className="hello" aria-label={t("Profile")}>
        <div className="hello__top">
          <span className="avatar" aria-hidden>{initials(name)}</span>
          <div><h2>{name}</h2><p className="muted"><bdi>{contact}</bdi></p><span className={`chip${dealer ? " chip--dealer" : ""}`}>{t(dealer ? "Dealer" : "Customer")}</span></div>
          <Link href="/account/profile" className="btn btn--line"><span className="only-desktop">{t("Edit profile")}</span><span className="only-mobile">{t("Edit")}</span></Link>
        </div>
        <div className="hello__stats">
          <Link href="/account/orders"><span>{t("Active orders")}</span><b>{active}</b></Link>
          <Link href="/account/orders" className="only-desktop"><span>{t("All orders")}</span><b>{total}</b></Link>
          <Link href="/wishlist"><span>{t("Wishlist")}</span><b>{wish.length}</b></Link>
          <Link href="/account/addresses"><span>{t("Addresses")}</span><b>{addresses}</b></Link>
        </div>
      </section>

      <div className="duo">
        {recent[0] ? <LatestOrder order={recent[0]} /> : <section className="acard latest"><h2>{t("No orders yet.")}</h2><p className="muted">{t("Your orders and their progress will show here.")}</p><Link href="/products" className="btn btn--gold">{t("Shop now")}</Link></section>}
        {dealer ? (
          <section className="acard grow"><StoreIcon size={26} /><h2>{d?.storeName}</h2><p>{t("You are shopping dealer packs at dealer prices.")}</p><Link href="/dealer/order" className="btn btn--gold">{t("Open the order sheet")}</Link></section>
        ) : (
          <section className="acard grow"><StoreIcon size={26} /><h2>{t(applied || "Run a pharmacy, salon or shop?")}</h2><p>{applied ? d?.storeName : t("Dealers buy by the case, with their own packs and prices.")}</p><Link href={d ? "/dealer/status" : "/dealer"} className="btn btn--gold">{t(d ? "Dealer application" : "Become a dealer")}</Link></section>
        )}
      </div>

      <nav className="only-mobile shortcuts" aria-label={t("My account")}>
        <Link href="/account/orders"><i><BoxIcon /></i>{t("My orders")}</Link>
        <Link href="/wishlist"><i><HeartIcon /></i>{t("Wishlist")}</Link>
        <Link href="/account/addresses"><i><PinIcon /></i>{t("Addresses")}</Link>
        {dealer ? <Link href="/dealer/order"><i><SheetIcon /></i>{t("Order sheet")}</Link> : <Link href="/account/profile"><i><UserIcon /></i>{t("Profile")}</Link>}
      </nav>

      {recent.length > 1 && <section className="only-desktop acard"><header><h2>{t("Recent orders")}</h2><Link href="/account/orders">{t("View all")}</Link></header><OrderList orders={recent} /></section>}
      <HelpStrip />
      <section className="only-mobile"><h2 className="rows__title">{t("Settings and help")}</h2><SettingsRows /><LogoutButton /></section>
    </AccountShell>
  );
}
