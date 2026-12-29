import type { CartSummary } from "@imerbela/orders";
import { price } from "@/lib/format";
import { getI18n } from "@/lib/i18n";

export async function Summary({ summary: s }: { summary: CartSummary }) {
  const { lang, t } = await getI18n();
  const done = s.freeShippingFrom ? Math.min(100, (s.subtotal / s.freeShippingFrom) * 100) : 100;
  return (
    <div className="totals">
      <div className="free">
        <p>{s.freeShippingRemaining ? t("Add {x} more for free delivery.", { x: price(s.freeShippingRemaining, lang) }) : t("You have free delivery.")}</p>
        <i><b style={{ inlineSize: `${done}%` }} /></i>
      </div>
      <p><span>{t("Subtotal")}</span><span>{price(s.subtotal, lang)}</span></p>
      <p><span>{t("Delivery")}</span><span>{s.shipping ? price(s.shipping, lang) : t("Free")}</span></p>
      <p className="totals__total"><span>{t("Total")}</span><b>{price(s.total, lang)}</b></p>
      <p className="muted small">{t("Includes {x} VAT", { x: price(s.vat, lang) })}</p>
    </div>
  );
}
