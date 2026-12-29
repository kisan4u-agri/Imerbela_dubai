import { cookies } from "next/headers";
import { cache } from "react";
import { AR } from "./dictionary";
import type { Lang } from "./format";

export const LANG_COOKIE = "imbd_lang";

export type T = (text: string, vars?: Record<string, string | number>) => string;

export const makeT = (lang: Lang): T => (text, vars) => {
  let out = lang === "ar" ? (AR[text] ?? text) : text;
  for (const [k, v] of Object.entries(vars ?? {})) out = out.replace(`{${k}}`, String(v));
  return out;
};

export const getLang = cache(async (): Promise<Lang> => ((await cookies()).get(LANG_COOKIE)?.value === "ar" ? "ar" : "en"));

export async function getI18n() {
  const lang = await getLang();
  return { lang, t: makeT(lang) };
}
