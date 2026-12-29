import Link from "next/link";
import { inStock, type ProductCardData } from "@/lib/catalog";
import { packName, percentOff, pick, price } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getWishlist } from "@/lib/wishlist";
import { AddButton } from "./AddButton";
import { WishButton } from "./WishButton";

export async function ProductCard({ product: p }: { product: ProductCardData }) {
  const [{ lang, t }, wish] = await Promise.all([getI18n(), getWishlist()]);
  const v = p.variants.find(inStock) ?? p.variants[0];
  const off = percentOff(v.price, v.compareAtPrice);
  const title = pick(lang, p.title, p.titleAr);
  const image = p.images[0]?.url ?? v.image?.url;
  return (
    <article className="card">
      <WishButton productId={p.id} saved={wish.includes(p.id)} title={title} />
      <Link href={`/products/${p.slug}`} className="card__link">
        <div className="card__img">
          {image && <img src={image} alt="" loading="lazy" />}
          {off && <span className="tag">{t("Save {n}%", { n: off })}</span>}
        </div>
        <h3>{title}</h3>
        <p>{v.title !== "Default" ? packName(v.title, lang) : pick(lang, p.tagline ?? "", p.taglineAr)}{p.variants.length > 1 && ` · ${t(p.optionNames[0] === "Size" ? "{n} sizes" : "{n} packs", { n: p.variants.length })}`}</p>
      </Link>
      <p className="card__price">
        {off && <s>{price(v.compareAtPrice!, lang)}</s>}
        <b>{price(v.price, lang)}</b>
        
      </p>
      {v.unitsPerPack > 1 && <p className="card__unit">{t("{x} per piece", { x: price(Math.round(v.price / v.unitsPerPack), lang) })}</p>}
      <AddButton variantId={v.id} disabled={!inStock(v)} label={title} />
    </article>
  );
}
