export type Lang = "en" | "ar";

export const pick = (lang: Lang, en: string, ar: string | null | undefined) => (lang === "ar" && ar ? ar : en);
export const photo = (name: string) => `/media/products/${name}.webp`;

/** Sizes and packs are written once in English in content/products.ts; the usual words are translated here. */
export const packName = (title: string, lang: Lang) =>
  lang === "en" ? title : title.replace(/pack of (\d+)/i, "عبوة من $1").replace(/single/i, "قطعة واحدة").replace(/(\d+)\s*ml/gi, "$1 مل");
