"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useI18n } from "./I18n";
import { ChevronLeft } from "./Icons";

/** Where "Back" goes when the visitor came straight to this page, from a shared link for example. */
function parentOf(path: string) {
  if (path.startsWith("/products/")) return "/products";
  if (path.startsWith("/account/orders/")) return "/account/orders";
  if (/^\/account\/(orders|addresses|profile)$/.test(path)) return "/account";
  if (path.startsWith("/dealer/")) return "/dealer";
  if (path === "/checkout") return "/cart";
  if (path.startsWith("/order/")) return "/products";
  return "/";
}

/** Back button on every page except the home page. It never leaves the site. */
export function BackBar() {
  const { t } = useI18n();
  const path = usePathname();
  const router = useRouter();
  const first = useRef(path);
  const moved = useRef(false);
  useEffect(() => {
    if (path !== first.current) moved.current = true;
  }, [path]);
  if (path === "/") return null;

  function back() {
    // The browser knows whether the previous page was on this site; older browsers don't say, so count our own moves there.
    // After an order the previous page is a checkout that no longer exists.
    const nav = (window as { navigation?: { canGoBack: boolean } }).navigation;
    if (!path.startsWith("/order/") && (nav ? nav.canGoBack : moved.current)) router.back();
    else router.push(parentOf(path));
  }
  return (
    <div className="wrap backbar">
      <button type="button" onClick={back}><ChevronLeft size={20} />{t("Back")}</button>
    </div>
  );
}
