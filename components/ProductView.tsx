"use client";

import { useRef, useState } from "react";
import type { Product } from "@/content/products";
import { packName, photo, pick } from "@/lib/format";
import { BuyButtons } from "./BuyButtons";
import { useI18n } from "./I18n";

/** Product page top. One state, two layouts: thumbnails and a side panel on desktop, a swipe gallery and fixed shop buttons on phones. */
export function ProductView({ product: p }: { product: Product }) {
  const { lang, t } = useI18n();
  const [v, setV] = useState(p.variants[0]);
  const [shot, setShot] = useState(0);
  const swipe = useRef<HTMLDivElement>(null);
  const title = pick(lang, p.title, p.titleAr);
  const list = lang === "ar" ? p.pointsAr : p.points;

  function choose(next: typeof v) {
    setV(next);
    const i = p.images.indexOf(next.image ?? "");
    if (i < 0) return;
    setShot(i);
    const box = swipe.current;
    // The strip runs right to left in Arabic, where scroll positions are negative
    box?.scrollTo({ left: i * box.clientWidth * (lang === "ar" ? -1 : 1), behavior: "smooth" });
  }

  const heading = <><h1>{title}</h1><p className="muted">{pick(lang, p.tagline, p.taglineAr)}</p></>;
  const picker = p.variants.length > 1 && (
    <div className="picker" role="group" aria-label={t(p.option ?? "Pack")}>
      <span className="label">{t(p.option ?? "Pack")}</span>
      <div>{p.variants.map((x) => <button key={x.title} type="button" aria-pressed={x === v} onClick={() => choose(x)}>{packName(x.title, lang)}</button>)}</div>
    </div>
  );
  const buy = <BuyButtons variant={v} product={[title, v.title && packName(v.title, lang)].filter(Boolean).join(", ")} />;
  const note = <p className="muted small">{t("Price, delivery and returns are shown on Amazon and Noon.")}</p>;
  const about = (
    <div className="rte">
      <p>{pick(lang, p.intro, p.introAr)}</p>
      <ul>{list.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2>{t("How to use")}</h2>
      <p>{pick(lang, p.howTo, p.howToAr)}</p>
    </div>
  );

  return (
    <>
      <div className="only-desktop wrap pdp">
        <div className="pdp__gallery">
          <div className="pdp__thumbs">
            {p.images.map((src, i) => <button key={src} type="button" aria-label={t("Image {n}", { n: i + 1 })} aria-pressed={i === shot} onClick={() => setShot(i)}><img src={photo(src)} alt="" loading="lazy" /></button>)}
          </div>
          <div className="pdp__main"><img src={photo(p.images[shot])} alt={title} /></div>
        </div>
        <div className="pdp__side">{heading}{picker}{buy}{note}{about}</div>
      </div>

      <div className="only-mobile mpdp">
        <div className="mpdp__swipe" ref={swipe} onScroll={(e) => setShot(Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth))}>
          {p.images.map((src, i) => <img key={src} src={photo(src)} alt={i ? "" : title} loading={i ? "lazy" : undefined} />)}
        </div>
        <div className="dots" aria-hidden>{p.images.map((src, i) => <i key={src} className={i === shot ? "on" : ""} />)}</div>
        <div className="mpdp__body">{heading}{picker}{note}{about}</div>
        <div className="buybar">{buy}</div>
      </div>
    </>
  );
}
