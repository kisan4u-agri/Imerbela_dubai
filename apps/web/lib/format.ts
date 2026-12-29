/** Pure helpers shared by server and client components (no database imports here). */
export type Lang = "en" | "ar";

export function price(fils: number, lang: Lang = "en"): string {
  const n = (fils / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return lang === "ar" ? `${n} د.إ` : `AED ${n}`;
}

export const percentOff = (now: number, was: number | null | undefined) => (was && was > now ? Math.round(((was - now) / was) * 100) : null);

export const pick = (lang: Lang, en: string, ar: string | null | undefined) => (lang === "ar" && ar ? ar : en);

/** Pack names are typed once in English in the admin; the usual words are translated here. */
export function packName(title: string, lang: Lang): string {
  if (lang === "en") return title;
  return title
    .replace(/pack of (\d+)/i, "عبوة من $1")
    .replace(/counter box of (\d+)/i, "علبة عرض من $1")
    .replace(/case of (\d+)/i, "صندوق من $1")
    .replace(/box of (\d+)/i, "علبة من $1")
    .replace(/carton of (\d+)/i, "كرتونة من $1")
    .replace(/single bottle/i, "عبوة واحدة")
    .replace(/single/i, "قطعة واحدة")
    .replace(/(\d+)\s*ml/gi, "$1 مل")
    .replace(/\(free gift\)/i, "")
    .replace(/, /g, "، ");
}

/** Only paths inside this site, so a login link can't send people elsewhere. */
export const safePath = (p: unknown, fallback = "/account") => (typeof p === "string" && /^\/(?![/\\])/.test(p) ? p : fallback);
