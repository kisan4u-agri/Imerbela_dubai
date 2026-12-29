"use client";

import { useActionState, useRef, useState } from "react";
import { addToCartAction, type CartActionState } from "@/lib/actions/cart";
import { packName, percentOff, price } from "@/lib/format";
import { useI18n } from "./I18n";
import Link from "next/link";
import { WishButton } from "./WishButton";

export type ViewVariant = {
  id: number; title: string; price: number; was: number | null; units: number; min: number; max: number; image: string | null;
  includes: { title: string; detail: string; quantity: number; free: boolean }[];
};
type Props = { title: string; tagline: string; optionName: string | null; images: string[]; variants: ViewVariant[]; productId: number; saved: boolean; dealer: boolean; children: React.ReactNode };

/** Product page top. One state, two layouts: thumbnails and a side panel on desktop, a swipe gallery and a fixed buy bar on phones. */
export function ProductView({ title, tagline, optionName, images, variants, productId, saved, dealer, children }: Props) {
  const { lang, t } = useI18n();
  const first = variants.find((v) => v.max >= v.min) ?? variants[0];
  const [v, setV] = useState(first);
  const [qty, setQty] = useState(first.min);
  const [shot, setShot] = useState(0);
  const [state, action, pending] = useActionState<CartActionState, FormData>(addToCartAction, null);
  const swipe = useRef<HTMLDivElement>(null);
  const soldOut = v.max < v.min;
  const off = percentOff(v.price, v.was);

  function show(i: number) {
    setShot(i);
    const box = swipe.current;
    // The strip runs right to left in Arabic, where scroll positions are negative
    box?.scrollTo({ left: i * box.clientWidth * (lang === "ar" ? -1 : 1), behavior: "smooth" });
  }
  function choose(next: ViewVariant) {
    setV(next);
    setQty(next.min);
    const i = images.indexOf(next.image ?? "");
    if (i >= 0) show(i);
  }

  const heading = (
    <>
      {dealer && <span className="chip chip--dealer">{t("Dealer price")}</span>}
      <div className="pdp__title"><h1>{title}</h1><WishButton productId={productId} saved={saved} title={title} /></div>
      <p className="muted">{tagline}</p>
      <p className="pdp__price">
        <b>{price(v.price, lang)}</b>
        {off && <><s>{price(v.was!, lang)}</s><span className="tag">{t("Save {n}%", { n: off })}</span></>}
      </p>
      {v.units > 1 && <p className="pdp__unit">{t("{x} per piece", { x: price(Math.round(v.price / v.units), lang) })}</p>}
      <p className="muted small">{t("Prices include 5% VAT")}</p>
    </>
  );
  const picker = variants.length > 1 && (
    <div className="picker" role="group" aria-label={t(optionName ?? "Pack")}>
      <span className="label">{t(optionName ?? "Pack")}</span>
      <div>
        {variants.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === v.id} onClick={() => choose(x)}>
            {packName(x.title, lang)}<small>{x.max < x.min ? t("Sold out") : price(x.price, lang)}</small>
          </button>
        ))}
      </div>
    </div>
  );
  const includes = v.includes.length > 0 && (
    <div className="includes">
      <span className="label">{t("In this pack")}</span>
      <ul>{v.includes.map((c, i) => <li key={i}>{c.quantity} × {c.title} {packName(c.detail, lang)} {c.free && <b>{t("Free")}</b>}</li>)}</ul>
    </div>
  );
  const stepper = (
    <div className="stepper">
      <button type="button" aria-label={t("Decrease quantity")} disabled={qty <= v.min} onClick={() => setQty(qty - 1)}>−</button>
      <output aria-label={t("Quantity")}>{qty}</output>
      <button type="button" aria-label={t("Increase quantity")} disabled={qty >= v.max} onClick={() => setQty(qty + 1)}>+</button>
    </div>
  );
  const hidden = (
    <>
      <input type="hidden" name="variantId" value={v.id} />
      <input type="hidden" name="quantity" value={qty} />
    </>
  );
  const status = state && <p role="status" className={state.ok ? "notice" : "notice notice--error"}>{t(state.message)} {state.ok && <Link href="/cart">{t("View bag")}</Link>}</p>;

  return (
    <>
      <div className="only-desktop wrap pdp">
        <div className="pdp__gallery">
          <div className="pdp__thumbs">
            {images.map((src, i) => <button key={src} type="button" aria-label={t("Image {n}", { n: i + 1 })} aria-pressed={i === shot} onClick={() => setShot(i)}><img src={src} alt="" loading="lazy" /></button>)}
          </div>
          <div className="pdp__main"><img src={images[shot]} alt={title} loading="lazy" /></div>
        </div>
        <div className="pdp__side">
          {heading}{picker}{includes}
          {v.min > 1 && <p className="small">{t("Minimum order: {n}", { n: v.min })}</p>}
          <form action={action} className="pdp__buy">
            {hidden}{stepper}
            <button className="btn btn--gold" disabled={soldOut || pending}>{soldOut ? t("Sold out") : pending ? t("Adding…") : t("Add to bag")}</button>
            <button className="btn btn--line" name="buyNow" value="1" disabled={soldOut || pending}>{t("Buy now")}</button>
          </form>
          {status}
          {children}
        </div>
      </div>

      <div className="only-mobile mpdp">
        <div className="mpdp__swipe" ref={swipe} onScroll={(e) => setShot(Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth))}>
          {images.map((src, i) => <img key={src} src={src} alt={i ? "" : title} loading="lazy" />)}
        </div>
        <div className="dots" aria-hidden>{images.map((src, i) => <i key={src} className={i === shot ? "on" : ""} />)}</div>
        <div className="mpdp__body">
          {heading}{picker}{includes}
          {v.min > 1 && <p className="small">{t("Minimum order: {n}", { n: v.min })}</p>}
          {status}
          {children}
        </div>
        <form action={action} className="buybar">
          {hidden}{stepper}
          <button className="btn btn--gold" disabled={soldOut || pending}>{soldOut ? t("Sold out") : pending ? t("Adding…") : `${t("Add to bag")} · ${price(v.price * qty, lang)}`}</button>
        </form>
      </div>
    </>
  );
}
