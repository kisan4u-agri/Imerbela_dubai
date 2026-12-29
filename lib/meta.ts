import type { Metadata } from "next";
import { PRODUCTS } from "@/content/products";
import { AR } from "./dictionary";
import { pick, type Lang } from "./format";

export const makeMeta = (lang: Lang, title: string): Metadata => ({ title: lang === "ar" ? (AR[title] ?? title) : title });

export function productMeta(lang: Lang, slug: string): Metadata {
  const p = PRODUCTS.find((x) => x.slug === slug);
  return p ? { title: pick(lang, p.title, p.titleAr), description: pick(lang, p.intro, p.introAr) } : {};
}
