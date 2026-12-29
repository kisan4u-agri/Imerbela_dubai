"use client";

import { useSearchParams } from "next/navigation";
import { CATEGORIES, PRODUCTS } from "@/content/products";
import { Link, useI18n } from "./I18n";
import { ProductCard } from "./ProductCard";

const NEEDS = [
  { slug: "dandruff", label: "Dandruff" }, { slug: "hair-fall", label: "Hair fall" }, { slug: "frizz", label: "Dry, frizzy hair" },
  { slug: "pain", label: "Joints and muscles" }, { slug: "cold", label: "Cold and headache" },
];

/** Filters and search run in the browser, over the products already on the page. */
export function ProductList() {
  const sp = useSearchParams();
  return <ProductGrid category={sp.get("category")} need={sp.get("need")} q={sp.get("q")?.trim()} />;
}

/** Without filters this is what the built page contains, so search engines and slow phones get every product at once. */
export function ProductGrid({ category, need, q }: { category?: string | null; need?: string | null; q?: string }) {
  const { t } = useI18n();
  const words = q?.toLowerCase().split(/\s+/) ?? [];
  const found = PRODUCTS.filter((p) => {
    const text = [p.title, p.titleAr, p.tagline, p.taglineAr, ...p.tags].join(" ").toLowerCase();
    return (!category || p.category === category) && (!need || p.tags.includes(need.replace(/-/g, " "))) && words.every((w) => text.includes(w));
  });
  const cat = CATEGORIES.find((c) => c.slug === category);
  const nd = NEEDS.find((n) => n.slug === need);
  const title = q ? t('Results for "{q}"', { q }) : t(nd?.label ?? cat?.name ?? "All products");
  const link = (href: string, label: string, on: boolean) => <Link key={href} href={href} aria-current={on ? "true" : undefined}>{t(label)}</Link>;
  const cats = [link("/products", "All", !category && !need && !q), ...CATEGORIES.map((c) => link(`/products?category=${c.slug}`, c.name, c.slug === category))];
  const needs = NEEDS.map((n) => link(`/products?need=${n.slug}`, n.label, n.slug === need));
  return (
    <div className="listing">
      <nav className="only-mobile filterbar"><div>{cats}{needs}</div></nav>
      <div className="wrap listing__in">
        <aside className="only-desktop filters"><h2>{t("Category")}</h2>{cats}<h2>{t("By need")}</h2>{needs}</aside>
        <div>
          <div className="listing__head"><h1>{title}</h1><span className="muted">{t("{n} products", { n: found.length })}</span></div>
          {found.length ? <div className="grid grid--3">{found.map((p) => <ProductCard key={p.slug} product={p} />)}</div> : <div className="empty"><p>{t("Nothing matches that yet.")}</p><Link href="/products" className="btn">{t("Clear filters")}</Link></div>}
        </div>
      </div>
    </div>
  );
}
