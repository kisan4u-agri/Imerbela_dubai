"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "./I18n";
import { ChevronLeft, ChevronRight } from "./Icons";

/** One line that scrolls sideways: swipe on phones, arrows on desktop, dots when asked for. */
export function Rail({ children, className = "", dots, label }: { children: React.ReactNode; className?: string; dots?: number; label: string }) {
  const { lang, t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState({ start: true, end: false, i: 0 });
  const dir = lang === "ar" ? -1 : 1;
  const update = () => {
    const b = box.current;
    if (!b) return;
    const x = Math.abs(b.scrollLeft);
    const max = b.scrollWidth - b.clientWidth;
    const next = { start: x < 4, end: x > max - 4, i: max > 4 && dots ? Math.round((x / max) * (dots - 1)) : 0 };
    setAt((old) => (old.start === next.start && old.end === next.end && old.i === next.i ? old : next));
  };
  useEffect(() => {
    update();
    addEventListener("resize", update);
    return () => removeEventListener("resize", update);
  });
  const go = (d: number) => box.current?.scrollBy({ left: d * dir * box.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className={`rail ${className}`}>
      <div className="rail__row" ref={box} onScroll={update} role="group" aria-label={label} tabIndex={0}>{children}</div>
      {!(at.start && at.end) && (
        <div className="only-desktop rail__arrows">
          <button type="button" aria-label={t("Previous")} disabled={at.start} onClick={() => go(-1)}><ChevronLeft /></button>
          <button type="button" aria-label={t("Next")} disabled={at.end} onClick={() => go(1)}><ChevronRight /></button>
        </div>
      )}
      {dots && !(at.start && at.end) && <div className="only-mobile rail__dots" aria-hidden><div className="dots">{Array.from({ length: dots }, (_, i) => <i key={i} className={i === at.i ? "on" : ""} />)}</div>{t("Swipe to explore")}</div>}
    </div>
  );
}
