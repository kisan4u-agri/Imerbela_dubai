"use client";

import { usePathname } from "next/navigation";
import { Link, useI18n } from "./I18n";
import { GridIcon, HomeIcon, LeafIcon, PhoneIcon } from "./Icons";

const TABS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/products", label: "Products", Icon: GridIcon },
  { href: "/about", label: "About us", Icon: LeafIcon },
  { href: "/contact", label: "Contact", Icon: PhoneIcon },
];

/** Phone navigation. Product pages have the shop buttons down there instead. */
export function TabBar() {
  const { t } = useI18n();
  const path = usePathname().replace(/^\/ar(?=\/|$)/, "") || "/";
  if (/^\/products\/.+/.test(path)) return null;
  return (
    <nav className="only-mobile tabbar" aria-label={t("Menu")}>
      {TABS.map(({ href, label, Icon }) => <Link key={href} href={href} aria-current={(href === "/" ? path === "/" : path.startsWith(href)) ? "page" : undefined}><Icon />{t(label)}</Link>)}
    </nav>
  );
}
