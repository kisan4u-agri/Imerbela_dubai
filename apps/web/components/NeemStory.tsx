"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "./I18n";
import { NeemArt, NeemDefs } from "./NeemArt";

const CHAPTERS = [
  ["The tree", "Azadirachta indica, the neem tree. Its leaves and seeds have been part of ayurvedic care for generations."],
  ["The kernel", "Inside every seed sits a kernel. It holds more of the active compounds than the leaf does."],
  ["The extract", "Limonoids, nimbidin, azadirachtin, fatty acids and antioxidants, drawn from the kernel."],
  ["Your ritual", "Shampoo, conditioner and serum that care for the scalp and help with dandruff and hair fall."],
] as const;

/**
 * From tree to bottle along a gold thread. On desktop the arched window stays in view and its picture
 * follows the chapter being read; on phones every chapter carries its own picture.
 */
export function NeemStory() {
  const { t } = useI18n();
  const list = useRef<HTMLOListElement>(null);
  const [at, setAt] = useState(0);
  const [fill, setFill] = useState(0);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const el = list.current;
      if (!el) return;
      const line = innerHeight * 0.55;
      const box = el.getBoundingClientRect();
      setFill(Math.min(1, Math.max(0, (line - box.top) / box.height)));
      const passed = [...el.children].filter((c) => c.getBoundingClientRect().top < line).length;
      setAt(Math.max(0, passed - 1));
    };
    const onScroll = () => { frame ||= requestAnimationFrame(read); };
    read();
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  return (
    <section className="neem" id="neem">
      <NeemDefs />
      <div className="wrap">
        <header className="title"><span className="neem__word" aria-hidden>NEEM</span><h2>{t("The story of neem")}</h2><p>{t("From one small seed to your evening ritual.")}</p></header>
        <div className="neem__grid">
          <div className="only-desktop neem__stage">
            <div className="arch">{CHAPTERS.map((_, i) => <div key={i} className={i === at ? "on" : ""}><NeemArt step={i} /></div>)}</div>
          </div>
          <ol ref={list} style={{ "--fill": fill } as React.CSSProperties}>
            {CHAPTERS.map(([name, text], i) => (
              <li key={name} className={i <= at ? "on" : ""} aria-current={i === at ? "step" : undefined}>
                <div className="only-mobile arch arch--small"><NeemArt step={i} /></div>
                <div><h3>{t(name)}</h3><p>{t(text)}</p>{i === 3 && <Link href="/products?category=hair-care" className="btn btn--gold">{t("Shop neem care")}</Link>}</div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
