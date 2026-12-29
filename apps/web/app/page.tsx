import Link from "next/link";
import { prisma } from "@imerbela/db";
import { emirateName, getHome } from "@imerbela/orders";
import { HeroVideo } from "@/components/HeroVideo";
import { PinIcon } from "@/components/Icons";
import { NeemStory } from "@/components/NeemStory";
import { ProductCard } from "@/components/ProductCard";
import { Rail } from "@/components/Rail";
import { listProducts } from "@/lib/catalog";
import { pick } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getBuyer } from "@/lib/session";

/** Order set by the owner: video, cards, neem story, stores, products in one line, how we started. */
export default async function HomePage() {
  const [{ lang, t }, buyer, home, stores] = await Promise.all([getI18n(), getBuyer(), getHome(), prisma.store.findMany({ where: { isVisible: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] })]);
  const products = await listProducts(buyer);
  const { hero, cards, about } = home;
  // A card may point at a product this buyer can't see (dealers don't get the gift kit): send them to the range instead
  const link = (href: string) => {
    const slug = /^\/products\/([^/?#]+)/.exec(href)?.[1];
    return slug && !products.some((p) => p.slug === slug) ? "/products" : href || "/products";
  };

  return (
    <>
      <HeroVideo
        video={hero.video} videoMobile={hero.videoMobile} poster={hero.poster} posterMobile={hero.posterMobile} href={link(hero.href)}
        eyebrow={pick(lang, hero.eyebrow, hero.eyebrowAr)} title={pick(lang, hero.title, hero.titleAr)} text={pick(lang, hero.text, hero.textAr)} button={pick(lang, hero.button, hero.buttonAr)}
      />

      <section className="silk">
        <Rail className="tales" dots={cards.length} label={t("The royal apothecary")}>
          {cards.map((c, i) => (
            <Link key={i} href={link(c.href)} className="tale"><img src={c.image} alt="" loading="lazy" /><span>{pick(lang, c.title, c.titleAr)}</span></Link>
          ))}
        </Rail>
      </section>

      <NeemStory />

      {stores.length > 0 && (
        <section className="stores" id="stores">
          <header className="wrap title"><h2>{t("Find us near you")}</h2><p>{t("Shops in the Emirates that carry Imerbela.")}</p></header>
          <Rail label={t("Stores")}>
            {stores.map((s) => {
              const place = [s.address, s.area, emirateName(s.emirateCode)].filter(Boolean).join(", ");
              return (
                <article key={s.id} className="store">
                  <div className="store__top">{s.image ? <img src={s.image} alt="" loading="lazy" /> : <PinIcon size={30} />}</div>
                  <h3>{pick(lang, s.name, s.nameAr)}</h3>
                  <p>{[s.address, s.area, emirateName(s.emirateCode, lang)].filter(Boolean).join(lang === "ar" ? "، " : ", ")}</p>
                  {s.phone && <a href={`tel:${s.phone}`} dir="ltr">{s.phone}</a>}
                  <a href={s.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name}, ${place}`)}`} target="_blank" rel="noreferrer">{t("Get directions")}</a>
                </article>
              );
            })}
          </Rail>
          {buyer !== "DEALER" && <p className="stores__more"><Link href="/dealer">{t("Ask to stock Imerbela")}</Link></p>}
        </section>
      )}

      <section className="apothecary">
        <header className="wrap title"><h2>{t("The royal apothecary")}</h2><p>{t("Botanical care, priced in dirhams.")}</p></header>
        <Rail label={t("All products")}>{products.map((p) => <ProductCard key={p.id} product={p} />)}</Rail>
        <p className="stores__more"><Link href="/products">{t("View all")}</Link></p>
      </section>

      <section className="origin">
        <div className="wrap">
          {about.image && <div className="origin__img"><img src={about.image} alt="" loading="lazy" /></div>}
          <div>
            <h2>{pick(lang, about.title, about.titleAr)}</h2>
            <p>{pick(lang, about.text, about.textAr)}</p>
            <h3>{pick(lang, about.goalTitle, about.goalTitleAr)}</h3>
            <p>{pick(lang, about.goal, about.goalAr)}</p>
            <Link href="/policies/about" className="btn btn--line">{t("Read more")}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
