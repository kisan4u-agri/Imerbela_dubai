"use client";

import Link from "next/link";
import { useState } from "react";
import { price } from "@/lib/format";
import { useI18n } from "./I18n";

export type QuizProduct = { slug: string; title: string; image: string; price: number };

const STEPS = {
  hair: { label: "My hair or scalp", answers: [["Flakes and itching", "neem-shampoo"], ["Hair is falling", "neem-hair-serum"], ["Dry and frizzy", "neem-conditioner"], ["I want the full routine", "neem-hair-care-kit"]] },
  body: { label: "Aches and stiffness", answers: [["One sore spot", "red-heat-60ml"], ["Often, or more than one person", "red-heat-60ml"]] },
  nose: { label: "Blocked nose or headache", answers: [["At home", "nabuz"], ["On the move", "nabuz"]] },
} as const;

export function Quiz({ products }: { products: QuizProduct[] }) {
  const { lang, t } = useI18n();
  const [need, setNeed] = useState<keyof typeof STEPS | null>(null);
  const [slug, setSlug] = useState<string | null>(null);
  const result = products.find((p) => p.slug === slug);
  const has = (s: string) => products.some((p) => p.slug === s);
  const needs = (Object.keys(STEPS) as (keyof typeof STEPS)[]).filter((k) => STEPS[k].answers.some(([, s]) => has(s)));

  return (
    <div className="quiz" aria-live="polite">
      {result ? (
        <div className="quiz__result">
          <img src={result.image} alt="" />
          <div>
            <p>{t("Start with this")}</p>
            <h3>{result.title}</h3>
            <b>{price(result.price, lang)}</b>
            <div>
              <Link href={`/products/${result.slug}`} className="btn btn--gold">{t("See product")}</Link>
              <button className="link" onClick={() => { setNeed(null); setSlug(null); }}>{t("Start again")}</button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <h3>{t(need ? "Tell us a little more" : "What bothers you most?")}</h3>
          <div className="quiz__answers">
            {need
              ? STEPS[need].answers.filter(([, s]) => has(s)).map(([label, s]) => <button key={label} onClick={() => setSlug(s)}>{t(label)}</button>)
              : needs.map((k) => <button key={k} onClick={() => setNeed(k)}>{t(STEPS[k].label)}</button>)}
          </div>
        </>
      )}
    </div>
  );
}
