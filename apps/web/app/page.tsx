import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { Quiz } from "@/components/Quiz";
import { getCategories, listProducts, NEEDS } from "@/lib/catalog";
import { pick } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { getBuyer, getCustomer } from "@/lib/session";

const RITUAL = [
  { slug: "neem-shampoo", image: "/media/products/neem-shampoo-300.webp", name: "Cleanse", text: "Massage the shampoo into a wet scalp for a minute." },
  { slug: "neem-conditioner", image: "/media/products/neem-conditioner-300.webp", name: "Condition", text: "Spread the conditioner through the lengths, then rinse." },
  { slug: "neem-hair-serum", image: "/media/products/neem-serum-1.webp", name: "Feed", text: "Press a few drops of serum into a dry scalp." },
];

export default async function HomePage() {
  const [{ lang, t }, buyer, customer] = await Promise.all([getI18n(), getBuyer(), getCustomer()]);
  const [products, categories] = await Promise.all([listProducts(buyer), getCategories(buyer)]);
  const dealer = buyer === "DEALER";
  const by = (slug: string) => products.filter((p) => p.categories.some((c) => c.category.slug === slug));
  const needs = NEEDS.filter((n) => products.some((p) => p.tags.includes(n.slug.replace(/-/g, " "))));
  const ritual = RITUAL.filter((r) => products.some((p) => p.slug === r.slug));
  const kit = products.find((p) => p.slug === "neem-hair-care-kit");
  const quiz = products.map((p) => ({ slug: p.slug, title: pick(lang, p.title, p.titleAr), image: p.images[0]?.url ?? "", price: Math.min(...p.variants.map((v) => v.price)) }));

  const dealerHello = dealer && (
    <section className="hello"><div className="wrap">
      <div><h2>{t("Welcome back")}, {customer?.dealerProfile?.storeName}</h2><p>{t("You are shopping dealer packs at dealer prices.")}</p></div>
      <Link href="/dealer/order" className="btn btn--gold">{t("Open the order sheet")}</Link>
    </div></section>
  );
  const hair = { href: "/products?category=hair-care", title: t("Care for the roots"), text: t("Neem seed kernel hair care for dandruff and hair fall."), cta: t("Shop hair care"), image: "/media/products/neem-kit-1.webp" };
  const body = { href: "/products?category=pain-relief", title: t("Relief for the body"), text: t("Red Heat, a warming ayurvedic oil for joints and muscles."), cta: t("Shop pain relief"), image: "/media/products/red-heat-60.webp" };
  const kernel = (
    <section className="kernel"><div className="wrap">
      <h2>{t("Why the kernel")}</h2>
      <p>{t("Most neem hair care uses the leaf. We use the kernel, the part of the seed that holds the oil.")}</p>
    </div></section>
  );
  const dealerBand = !dealer && (
    <section className="band"><div className="wrap">
      <div><h2>{t("Run a pharmacy, salon or shop?")}</h2><p>{t("Dealers buy by the case, with their own packs and prices.")}</p></div>
      <Link href="/dealer" className="btn btn--gold">{t("Become a dealer")}</Link>
    </div></section>
  );
  const steps = (
    <ol className="ritual">
      {ritual.map((r) => (
        <li key={r.slug}><Link href={`/products/${r.slug}`}>
          <div className="ritual__img"><img src={r.image} alt="" loading="lazy" /></div>
          <h3>{t(r.name)}</h3><p>{t(r.text)}</p>
        </Link></li>
      ))}
    </ol>
  );

  return (
    <>
      {/* Desktop home */}
      <div className="only-desktop">
        <h1 className="sr">Imerbela</h1>
        {dealerHello}
        <section className="diptych">
          {[hair, body].map((h, i) => (
            <Link key={h.href} href={h.href} className={i ? "diptych__body" : "diptych__hair"}>
              <img src={h.image} alt="" />
              <div><h2>{h.title}</h2><p>{h.text}</p><span className="btn">{h.cta}</span></div>
            </Link>
          ))}
        </section>
        <section className="wrap section">
          <h2>{t("What do you need today?")}</h2>
          <div className="needs">
            {needs.map((n) => <Link key={n.slug} href={`/products?need=${n.slug}`} className={`need need--${n.tone}`}><img src={n.image} alt="" loading="lazy" /><span>{t(n.label)}</span></Link>)}
          </div>
        </section>
        <section className="wrap section">
          <div className="head"><h2>{t("The Imerbela range")}</h2><Link href="/products">{t("View all")}</Link></div>
          <div className="grid">{products.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
        {ritual.length === 3 && (
          <section className="ritual-band"><div className="wrap">
            <div className="head"><div><h2>{t("The neem ritual")}</h2><p>{t("Three steps, two or three times a week.")}</p></div>{kit && <Link href={`/products/${kit.slug}`} className="btn btn--gold">{t("Get all three in the kit")}</Link>}</div>
            {steps}
          </div></section>
        )}
        {!dealer && <section className="wrap section quiz-row"><div><h2>{t("Find your ritual")}</h2><p className="muted">{t("Two questions, one answer.")}</p></div><Quiz products={quiz} /></section>}
        {kernel}
        {dealerBand}
      </div>

      {/* Phone home */}
      <div className="only-mobile">
        {dealerHello}
        <nav className="circles" aria-label={t("By need")}>
          {needs.map((n) => <Link key={n.slug} href={`/products?need=${n.slug}`}><img src={n.image} alt="" />{t(n.label)}</Link>)}
        </nav>
        <div className="heroes">
          {[hair, body].map((h, i) => (
            <Link key={h.href} href={h.href} className={i ? "hero hero--body" : "hero hero--hair"}>
              <img src={h.image} alt="" /><h2>{h.title}</h2><p>{h.text}</p><span className="btn">{h.cta}</span>
            </Link>
          ))}
        </div>
        {categories.map((c) => (
          <section key={c.id} className="rail">
            <div className="head"><h2>{pick(lang, c.name, c.nameAr)}</h2><Link href={`/products?category=${c.slug}`}>{t("View all")}</Link></div>
            <div className="rail__row">{by(c.slug).map((p) => <ProductCard key={p.id} product={p} />)}</div>
          </section>
        ))}
        {ritual.length === 3 && <section className="ritual-band"><div className="wrap"><h2>{t("The neem ritual")}</h2><p>{t("Three steps, two or three times a week.")}</p>{steps}{kit && <Link href={`/products/${kit.slug}`} className="btn btn--gold btn--block">{t("Get all three in the kit")}</Link>}</div></section>}
        {!dealer && <section className="wrap section"><h2>{t("Find your ritual")}</h2><Quiz products={quiz} /></section>}
        {kernel}
        {dealerBand}
      </div>
    </>
  );
}
