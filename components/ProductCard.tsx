"use client";

import type { Product } from "@/content/products";
import { packName, photo, pick } from "@/lib/format";
import { Link, useI18n } from "./I18n";

export function ProductCard({ product: p }: { product: Product }) {
  const { lang, t } = useI18n();
  const sizes = p.variants.map((v) => v.title && packName(v.title, lang)).filter(Boolean).join(lang === "ar" ? "، " : ", ");
  return (
    <article className="card">
      <Link href={`/products/${p.slug}`} className="card__link">
        <div className="card__img"><img src={photo(p.images[0])} alt="" loading="lazy" /></div>
        <h3>{pick(lang, p.title, p.titleAr)}</h3>
        <p>{pick(lang, p.tagline, p.taglineAr)}</p>
        {sizes && <p className="card__sizes">{sizes}</p>}
        <span className="btn btn--gold">{t("View and buy")}</span>
      </Link>
    </article>
  );
}
