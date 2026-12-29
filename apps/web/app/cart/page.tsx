import Link from "next/link";
import { CartQty } from "@/components/CartQty";
import { Summary } from "@/components/Summary";
import { getCartSummary } from "@/lib/cart";
import { packName, pick, price } from "@/lib/format";
import { getI18n } from "@/lib/i18n";

export async function generateMetadata() {
  return { title: (await getI18n()).t("Your cart") };
}

export default async function CartPage() {
  const [{ lang, t }, { summary }] = await Promise.all([getI18n(), getCartSummary()]);
  if (!summary.lines.length) {
    return <div className="wrap section empty"><h1>{t("Your cart")}</h1><p>{t("Your cart is empty.")}</p><Link href="/products" className="btn btn--gold">{t("Continue shopping")}</Link></div>;
  }
  return (
    <div className="wrap section">
      <h1>{t("Your cart")}</h1>
      <div className="split">
        <ul className="lines">
          {summary.lines.map((l) => (
            <li key={l.variantId}>
              <Link href={`/products/${l.slug}`} className="lines__img">{l.image && <img src={l.image} alt="" />}</Link>
              <div>
                <Link href={`/products/${l.slug}`}><b>{pick(lang, l.title, l.titleAr)}</b></Link>
                {l.variantTitle && <p className="muted">{packName(l.variantTitle, lang)}</p>}
                {l.unitsPerPack > 1 && <p className="muted small">{t("{x} per piece", { x: price(Math.round(l.unitPrice / l.unitsPerPack), lang) })}</p>}
                {l.includes.filter((c) => c.isFree).map((c, i) => <p key={i} className="ok small">+ {pick(lang, c.title, c.titleAr)} ({t("Free")})</p>)}
                {!l.available && <p className="error small">{l.maxQty >= l.minQty ? t("Only {n} available. Please reduce the quantity.", { n: l.maxQty }) : t("This item can't be ordered right now. Please remove it.")}</p>}
                <CartQty variantId={l.variantId} quantity={l.quantity} min={l.minQty} max={l.maxQty} />
              </div>
              <b className="lines__total">{price(l.lineTotal, lang)}</b>
            </li>
          ))}
        </ul>
        <aside className="panel">
          <h2>{t("Order summary")}</h2>
          <Summary summary={summary} />
          {summary.hasUnavailable ? <span className="btn btn--gold btn--block" aria-disabled="true">{t("Checkout")}</span> : <Link href="/checkout" className="btn btn--gold btn--block">{t("Checkout")}</Link>}
        </aside>
      </div>
    </div>
  );
}
