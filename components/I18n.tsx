"use client";

import NextLink from "next/link";
import { createContext, useContext, type ComponentProps } from "react";
import { AR } from "@/lib/dictionary";
import type { Lang } from "@/lib/format";

const LangContext = createContext<Lang>("en");

export const LangProvider = ({ lang, children }: { lang: Lang; children: React.ReactNode }) => <LangContext value={lang}>{children}</LangContext>;

export function useI18n() {
  const lang = useContext(LangContext);
  const t = (text: string, vars?: Record<string, string | number>) => {
    let out = lang === "ar" ? (AR[text] ?? text) : text;
    for (const [k, v] of Object.entries(vars ?? {})) out = out.replace(`{${k}}`, String(v));
    return out;
  };
  /** English pages sit at the root, Arabic ones under /ar. */
  const to = (href: string) => (lang === "ar" && href.startsWith("/") ? `/ar${href}` : href);
  return { lang, t, to };
}

/** next/link that stays in the visitor's language. */
export function Link({ href, ...rest }: Omit<ComponentProps<typeof NextLink>, "href"> & { href: string }) {
  return <NextLink href={useI18n().to(href)} {...rest} />;
}
