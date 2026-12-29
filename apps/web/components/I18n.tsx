"use client";

import { createContext, useContext } from "react";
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
  return { lang, t };
}
