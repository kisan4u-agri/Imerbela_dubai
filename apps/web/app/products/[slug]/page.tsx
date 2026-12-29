import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { purchasableQty } from "@imerbela/orders";
import { ProductCard } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { getProduct, listProducts } from "@/lib/catalog";
import { pick } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getWishlist } from "@/lib/wishlist";
import { getBuyer } from "@/lib/session";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug, await getBuyer());
  if (!p) return {};
  const { lang } = await getI18n();
  return { title: p.seoTitle || pick(lang, p.title, p.titleAr), description: p.seoDescription || pick(lang, p.tagline ?? "", p.taglineAr) };
}

export default async function ProductPage({ params }: Props) {
  const [{ lang, t }, buyer] = await Promise.all([getI18n(), getBuyer()]);
  const p = await getProduct((await params).slug, buyer);
  if (!p) notFound();
  const related = (await listProducts(buyer)).filter((x) => x.id !== p.id).slice(0, 4);
  const images = [...new Set([...p.images.map((i) => i.url), ...p.variants.flatMap((v) => (v.image ? [v.image.url] : []))])];
  return (
    <>
      <ProductView
        title={pick(lang, p.title, p.titleAr)}
        tagline={pick(lang, p.tagline ?? "", p.taglineAr)}
        optionName={p.optionNames[0] ?? null}
        images={images}
        productId={p.id}
        saved={(await getWishlist()).includes(p.id)}
        dealer={buyer === "DEALER"}
        variants={p.variants.map((v) => ({
          id: v.id, title: v.title, price: v.price, was: v.compareAtPrice, units: v.unitsPerPack, min: v.minOrderQty, max: purchasableQty(v, buyer), image: v.image?.url ?? null,
          includes: v.comboItems.map((c) => ({ title: pick(lang, c.componentVariant.product.title, c.componentVariant.product.titleAr), detail: c.componentVariant.title, quantity: c.quantity, free: c.isFree })),
        }))}
      >
        {/* Written by the admin, not by visitors */}
        <div className="rte" dangerouslySetInnerHTML={{ __html: pick(lang, p.descriptionHtml ?? "", p.descriptionHtmlAr) }} />
      </ProductView>
      <section className="wrap section">
        <h2>{t("You may also need")}</h2>
        <div className="grid">{related.map((x) => <ProductCard key={x.id} product={x} />)}</div>
      </section>
    </>
  );
}
