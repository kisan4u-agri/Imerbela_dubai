"use client";

import type { Variant } from "@/content/products";
import { useI18n } from "./I18n";

const SHOPS = [
  { key: "amazon", label: "Buy on Amazon", mark: <svg viewBox="0 0 40 12" width="34" aria-hidden><path d="M2 2c10 8 25 8 34 1" fill="none" stroke="#ff9900" strokeWidth="2.600" strokeLinecap="round" /><path d="m31 1.500 6 .4-1.200 5.600" fill="none" stroke="#ff9900" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" /></svg> },
  { key: "noon", label: "Buy on Noon", mark: null },
] as const;

/** Opens the product on the shop's own site in a new tab. Without a link the button is there but can't be clicked. */
export function BuyButtons({ variant, product }: { variant: Variant; product: string }) {
  const { t } = useI18n();
  return (
    <div className="shops">
      {SHOPS.map(({ key, label, mark }) => {
        const url = variant[key];
        return url ? (
          <a key={key} className={`shop shop--${key}`} href={url} target="_blank" rel="noopener" aria-label={`${t(label)}: ${product}`}><span>{t(label)}</span>{mark}</a>
        ) : (
          <span key={key} className={`shop shop--${key} shop--soon`} aria-disabled="true"><span>{t(label)}<small>{t("Link coming soon")}</small></span>{mark}</span>
        );
      })}
    </div>
  );
}
