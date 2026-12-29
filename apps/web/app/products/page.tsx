import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { SortSelect } from "@/components/SortSelect";
import { getCategories, listProducts, NEEDS, SORTS } from "@/lib/catalog";
import { pick } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getBuyer } from "@/lib/session";

type Params = { category?: string; need?: string; q?: string; sort?: string };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export async function generateMetadata() {
  return { title: (await getI18n()).t("All products") };
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const sp: Params = { category: one(raw.category), need: one(raw.need), q: one(raw.q), sort: one(raw.sort) };
  const [{ lang, t }, buyer] = await Promise.all([getI18n(), getBuyer()]);
  const [products, categories] = await Promise.all([listProducts(buyer, sp), getCategories(buyer)]);
  const url = (over: Params) => {
    const q = new URLSearchParams(Object.entries({ ...sp, ...over }).filter((e): e is [string, string] => !!e[1]));
    return `/products${q.size ? `?${q}` : ""}`;
  };
  const category = categories.find((c) => c.slug === sp.category);
  const need = NEEDS.find((n) => n.slug === sp.need);
  const title = sp.q ? t('Results for "{q}"', { q: sp.q }) : need ? t(need.label) : category ? pick(lang, category.name, category.nameAr) : t("All products");
  const cats = [{ slug: undefined, label: t("All") }, ...categories.map((c) => ({ slug: c.slug as string | undefined, label: pick(lang, c.name, c.nameAr) }))];
  const sort = (
    <form action="/products">
      {(["category", "need", "q"] as const).map((k) => sp[k] && <input key={k} type="hidden" name={k} value={sp[k]} />)}
      <SortSelect key={sp.sort ?? ""} value={sp.sort ?? ""} label={t("Sort")} options={SORTS.map((s) => ({ key: s.key, label: t(s.label) }))} />
    </form>
  );
  const catLinks = cats.map((c) => <Link key={c.label} href={url({ category: c.slug, need: undefined })} aria-current={!sp.need && c.slug === sp.category ? "true" : undefined}>{c.label}</Link>);
  const needLinks = NEEDS.map((n) => <Link key={n.slug} href={url({ need: n.slug === sp.need ? undefined : n.slug, category: undefined })} aria-current={n.slug === sp.need ? "true" : undefined}>{t(n.label)}</Link>);

  return (
    <div className="listing">
      <nav className="only-mobile filterbar"><div>{catLinks}{needLinks}</div></nav>
      <div className="wrap listing__in">
        <aside className="only-desktop filters">
          <h2>{t("Category")}</h2>{catLinks}
          <h2>{t("By need")}</h2>{needLinks}
        </aside>
        <div>
          <div className="listing__head"><h1>{title}</h1><span className="muted">{t("{n} products", { n: products.length })}</span>{sort}</div>
          {products.length ? (
            <div className="grid grid--3">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          ) : (
            <div className="empty"><p>{t("Nothing matches that yet.")}</p><Link href="/products" className="btn">{t("Clear filters")}</Link></div>
          )}
        </div>
      </div>
    </div>
  );
}
