"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "./I18n";
import { BagIcon, GridIcon, HomeIcon, SheetIcon, UserIcon } from "./Icons";

/** Phone navigation. Product and checkout pages have their own bottom bar, so it steps aside there. */
export function TabBar({ count, dealer }: { count: number; dealer: boolean }) {
  const { t } = useI18n();
  const path = usePathname();
  if (/^\/products\/.+/.test(path) || path === "/checkout" || path === "/dealer/order") return null;
  const tabs = [
    { href: "/", label: "Home", Icon: HomeIcon },
    { href: "/products", label: "Shop", Icon: GridIcon },
    ...(dealer ? [{ href: "/dealer/order", label: "Order sheet", Icon: SheetIcon }] : []),
    { href: "/cart", label: "Cart", Icon: BagIcon },
    { href: "/account", label: "Account", Icon: UserIcon },
  ];
  return (
    <nav className="only-mobile tabbar" aria-label={t("Menu")}>
      {tabs.map(({ href, label, Icon }) => {
        const on = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined}>
            <span className="bag"><Icon />{label === "Cart" && count > 0 && <b>{count}</b>}</span>
            {t(label)}
          </Link>
        );
      })}
    </nav>
  );
}
