"use client";

import { Link, useI18n } from "./I18n";
import { NeemArt, NeemDefs } from "./NeemArt";

const CHAPTERS = [
  ["The tree", "Azadirachta indica, the neem tree. Its leaves and seeds have been part of ayurvedic care for generations."],
  ["The kernel", "Inside every seed sits a kernel. It holds more of the active compounds than the leaf does."],
  ["The extract", "Limonoids, nimbidin, azadirachtin, fatty acids and antioxidants, drawn from the kernel."],
  ["Your ritual", "Shampoo, conditioner and serum that care for the scalp and help with dandruff and hair fall."],
] as const;

/** From tree to bottle along a gold thread: four steps side by side on desktop, a compact list on phones. */
export function NeemStory() {
  const { t } = useI18n();
  return (
    <section className="neem" id="neem">
      <NeemDefs />
      <div className="wrap">
        <header className="title"><span className="neem__word" aria-hidden>NEEM</span><h2>{t("The story of neem")}</h2><p>{t("From one small seed to your evening ritual.")}</p></header>
        <ol>
          {CHAPTERS.map(([name, text], i) => (
            <li key={name}>
              <div className="arch"><NeemArt step={i} /></div>
              <div><h3>{t(name)}</h3><p>{t(text)}</p></div>
            </li>
          ))}
        </ol>
        <p className="neem__more"><Link href="/products?category=hair-care" className="btn btn--gold">{t("Shop neem care")}</Link></p>
      </div>
    </section>
  );
}
