"use client";

import { useActionState, useState } from "react";
import { addSheetAction, type CartActionState } from "@/lib/actions/cart";
import { packName, price } from "@/lib/format";
import { useI18n } from "./I18n";

export type SheetRow = { id: number; title: string; image: string | null; pack: string; price: number; units: number; min: number; max: number };

/** All dealer packs in one table. On phones each row turns into a compact card (see .sheet in globals.css). */
export function OrderSheet({ rows }: { rows: SheetRow[] }) {
  const { lang, t } = useI18n();
  const [qty, setQty] = useState<Record<number, string>>({});
  const [state, action, pending] = useActionState<CartActionState, FormData>(addSheetAction, null);
  const n = (id: number) => Math.max(0, Math.floor(Number(qty[id])) || 0);
  const packs = rows.reduce((s, r) => s + n(r.id), 0);
  const total = rows.reduce((s, r) => s + n(r.id) * r.price, 0);
  return (
    <form action={action}>
      <table className="sheet">
        <thead><tr><th>{t("Product")}</th><th>{t("Pack")}</th><th>{t("Pack price")}</th><th>{t("Per piece")}</th><th>{t("Packs")}</th></tr></thead>
        <tbody>
          {rows.map((r, i) => {
            const first = rows[i - 1]?.title !== r.title;
            const out = r.max < r.min;
            return (
              <tr key={r.id} className={first ? "sheet__first" : ""}>
                <td className="sheet__name">{first ? <>{r.image && <img src={r.image} alt="" loading="lazy" />}<b>{r.title}</b></> : <span className="sr">{r.title}</span>}</td>
                <td>{packName(r.pack, lang)}</td>
                <td><b>{price(r.price, lang)}</b></td>
                <td className="muted">{price(Math.round(r.price / r.units), lang)}</td>
                <td>{out ? <span className="muted">{t("Sold out")}</span> : (
                  <input name={`qty-${r.id}`} type="number" inputMode="numeric" min={r.min > 1 ? r.min : 0} max={r.max} placeholder="0" value={qty[r.id] ?? ""} onChange={(e) => setQty({ ...qty, [r.id]: e.target.value })} aria-label={`${t("Quantity")}: ${r.title}, ${packName(r.pack, lang)}`} />
                )}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="sheet__bar">
        {state && !state.ok ? <p className="error" role="alert">{t(state.message)}</p> : <p aria-live="polite">{t("{n} packs, {x}", { n: packs, x: price(total, lang) })}</p>}
        <button className="btn btn--gold" disabled={pending}>{pending ? t("Adding…") : t("Add all to cart")}</button>
      </div>
    </form>
  );
}
