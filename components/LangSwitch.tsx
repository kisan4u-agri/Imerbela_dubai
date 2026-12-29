"use client";

import { usePathname } from "next/navigation";
import { useI18n } from "./I18n";

/** The same page in the other language. A plain link, because each language is its own document. */
export function LangSwitch() {
  const { lang } = useI18n();
  const path = usePathname();
  const other = lang === "ar" ? path.replace(/^\/ar(?=\/|$)/, "") || "/" : `/ar${path}`;
  return <a className="lang" href={other} lang={lang === "ar" ? "en" : "ar"}>{lang === "ar" ? "English" : "العربية"}</a>;
}
