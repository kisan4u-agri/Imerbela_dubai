import Link from "next/link";
import { inStock, type ProductCardData } from "@/lib/catalog";
import { packName, percentOff, pick, price } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { AddButton } from "./AddButton";

export async function ProductCard({ product: p }: { product: ProductCardData }) {
  const { lang, t } = await getI18n();
  const v = p.variants.find(inStock) ?? p.variants[0];
  const off = percentOff(v.price, v.compareAtPrice);
  const title = pick(lang, p.title, p.titleAr);
  const image = p.images[0]?.url ?? v.image?.url;
  const many = p.variants.length > 1;
  return (
    <article className="card">
      <Link href={`/products/${p.slug}`} className="card__link">
        <div className="card__img">
          {image && <img src={image} alt="" loading="lazy" />}
          {off && <span className="tag">{t("Save {n}%", { n: off })}</span>}
        </div>
        <h3>{title}</h3>
        <p className="muted">{pick(lang, p.tagline ?? "", p.taglineAr)}</p>
      </Link>
      <p className="card__price">
        {off && <s>{price(v.compareAtPrice!, lang)}</s>}
        <b>{price(v.price, lang)}</b>
        {v.title !== "Default" && <span className="muted">{packName(v.title, lang)}</span>}
      </p>
      {v.unitsPerPack > 1 && <p className="card__unit">{t("{x} per piece", { x: price(Math.round(v.price / v.unitsPerPack), lang) })}</p>}
      {many
        ? <Link href={`/products/${p.slug}`} className="btn btn--line btn--block">{t("Choose size")}</Link>
        : <AddButton variantId={v.id} disabled={!inStock(v)} label={title} />}
    </article>
  );
}
