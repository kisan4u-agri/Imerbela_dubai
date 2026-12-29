"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useI18n } from "./I18n";
import { ChevronLeft } from "./Icons";

/** Back button on every page except the home page. It never leaves the site: a visitor who came in from a shared link goes up one level instead. */
export function BackBar() {
  const { t, to } = useI18n();
  const path = usePathname();
  const router = useRouter();
  const first = useRef(path);
  const moved = useRef(false);
  useEffect(() => {
    if (path !== first.current) moved.current = true;
  }, [path]);
  if (/^\/(ar\/?)?$/.test(path)) return null;

  function back() {
    // The browser knows whether the previous page was on this site; older ones don't say, so count our own moves there
    const nav = (window as { navigation?: { canGoBack: boolean } }).navigation;
    if (nav ? nav.canGoBack : moved.current) router.back();
    else router.push(to(/\/products\/./.test(path) ? "/products" : "/"));
  }
  return (
    <div className="wrap backbar">
      <button type="button" onClick={back}><ChevronLeft size={20} />{t("Back")}</button>
    </div>
  );
}
