"use client";

import { PRODUCTS } from "@/content/products";
import { ABOUT, CARDS, CONTACT, HERO, STORES } from "@/content/site";
import { pick } from "@/lib/format";
import { HeroVideo } from "./HeroVideo";
import { Link, useI18n } from "./I18n";
import { PinIcon } from "./Icons";
import { NeemStory } from "./NeemStory";
import { ProductCard } from "./ProductCard";
import { ProductView } from "./ProductView";
import { Rail } from "./Rail";

/** Order set by the owner: video, cards, neem story, stores, products in one line, how we started. */
export function Home() {
  const { lang, t } = useI18n();
  return (
    <>
      <HeroVideo {...HERO} eyebrow={pick(lang, HERO.eyebrow, HERO.eyebrowAr)} title={pick(lang, HERO.title, HERO.titleAr)} text={pick(lang, HERO.text, HERO.textAr)} button={pick(lang, HERO.button, HERO.buttonAr)} />
      <section className="silk">
        <Rail className="tales" dots={CARDS.length} label={t("The royal apothecary")}>
          {CARDS.map((c) => <Link key={c.title} href={c.href} className="tale"><img src={c.image} alt="" loading="lazy" /><span>{pick(lang, c.title, c.titleAr)}</span></Link>)}
        </Rail>
      </section>
      <NeemStory />
      {STORES.length > 0 && (
        <section className="stores" id="stores">
          <header className="wrap title"><h2>{t("Find us near you")}</h2><p>{t("Shops in the Emirates that carry Imerbela.")}</p></header>
          <Rail label={t("Stores")}>
            {STORES.map((s) => (
              <article key={s.name} className="store">
                <div className="store__top"><PinIcon size={30} /></div>
                <h3>{pick(lang, s.name, s.nameAr)}</h3>
                <p>{pick(lang, s.area, s.areaAr)}</p>
                {s.phone && <a href={`tel:${s.phone}`} dir="ltr">{s.phone}</a>}
                <a href={s.map || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name}, ${s.area}`)}`} target="_blank" rel="noopener">{t("Get directions")}</a>
              </article>
            ))}
          </Rail>
          <p className="stores__more"><Link href="/contact">{t("Ask to stock Imerbela")}</Link></p>
        </section>
      )}
      <section className="apothecary">
        <header className="wrap title"><h2>{t("The royal apothecary")}</h2><p>{t("Botanical care you can order on Amazon and Noon.")}</p></header>
        <Rail label={t("All products")}>{PRODUCTS.map((p) => <ProductCard key={p.slug} product={p} />)}</Rail>
        <p className="stores__more"><Link href="/products">{t("View all")}</Link></p>
      </section>
      <Origin />
    </>
  );
}

export function Origin({ page }: { page?: boolean }) {
  const { lang, t } = useI18n();
  const H = page ? "h1" : "h2";
  return (
    <section className="origin">
      <div className="wrap">
        <div className="origin__img"><img src={ABOUT.image} width={1400} height={1100} alt="" loading={page ? undefined : "lazy"} /></div>
        <div>
          <H>{pick(lang, ABOUT.title, ABOUT.titleAr)}</H>
          <p>{pick(lang, ABOUT.text, ABOUT.textAr)}</p>
          <h3>{pick(lang, ABOUT.goalTitle, ABOUT.goalTitleAr)}</h3>
          <p>{pick(lang, ABOUT.goal, ABOUT.goalAr)}</p>
          <Link href={page ? "/products" : "/about"} className="btn btn--line">{t(page ? "Explore the collection" : "Read more")}</Link>
        </div>
      </div>
    </section>
  );
}

export const About = () => <><Origin page /><NeemStory /></>;

export function ProductPage({ slug }: { slug: string }) {
  const { t } = useI18n();
  const p = PRODUCTS.find((x) => x.slug === slug)!;
  const related = [...PRODUCTS.filter((x) => x !== p && x.category === p.category), ...PRODUCTS.filter((x) => x.category !== p.category)].slice(0, 4);
  return (
    <>
      <ProductView product={p} />
      <section className="wrap section"><h2>{t("You may also need")}</h2><div className="grid">{related.map((x) => <ProductCard key={x.slug} product={x} />)}</div></section>
    </>
  );
}

export function Contact() {
  const { t } = useI18n();
  return (
    <div className="wrap wrap--narrow section">
      <h1>{t("Talk to us")}</h1>
      <p className="muted">{t("Ask about a product, or about selling Imerbela in your shop.")}</p>
      <div className="panel reach">
        {CONTACT.whatsapp && <a className="btn btn--gold" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener">WhatsApp</a>}
        {CONTACT.phone && <a className="btn" href={`tel:${CONTACT.phone}`}>{t("Call us")} <bdi dir="ltr">{CONTACT.phone}</bdi></a>}
        {CONTACT.email && <a className="btn" href={`mailto:${CONTACT.email}`}>{t("Email")} <bdi>{CONTACT.email}</bdi></a>}
      </div>
      <h2>{t("Already ordered?")}</h2>
      <p>{t("Delivery, returns and refunds are handled by the shop you bought from. Open your order on Amazon or Noon to get help.")}</p>
    </div>
  );
}

export function Privacy() {
  const { t } = useI18n();
  return (
    <div className="wrap wrap--narrow section">
      <h1>{t("Privacy")}</h1>
      <div className="rte">
        <p>{t("This website has no accounts, no checkout and no forms. It does not set cookies and does not collect personal data.")}</p>
        <p>{t("The buy buttons open Amazon or Noon, and the store links open Google Maps. Their own privacy policies apply there.")}</p>
        <p>{t("If you email or call us, we use your details only to answer you.")}</p>
      </div>
    </div>
  );
}

export function Missing() {
  const { t } = useI18n();
  return <div className="wrap section empty"><h1>{t("Page not found")}</h1><p>{t("This page doesn't exist any more.")}</p><Link href="/products" className="btn btn--gold">{t("All products")}</Link></div>;
}
