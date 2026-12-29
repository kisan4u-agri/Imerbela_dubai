"use client";

import { useEffect, useRef } from "react";
import { Link, useI18n } from "./I18n";
import { NeemArt, NeemDefs } from "./NeemArt";

const CHAPTERS = [
  ["The tree", "Azadirachta indica, the neem tree. Its leaves and seeds have been part of ayurvedic care for generations."],
  ["The kernel", "Inside every seed sits a kernel. It holds more of the active compounds than the leaf does."],
  ["The extract", "Limonoids, nimbidin, azadirachtin, fatty acids and antioxidants, drawn from the kernel."],
  ["Your ritual", "Shampoo, conditioner and serum that care for the scalp and help with dandruff and hair fall."],
] as const;

const ease = (x: number) => { const v = Math.min(1, Math.max(0, x)); return v * v * (3 - 2 * v); };

/**
 * From tree to bottle along a gold thread. The story stays in place while you scroll and each step
 * glides into the next. `--d` is how far a step is from being the current one; the CSS turns it into
 * movement. People who asked for less motion, and very low screens, get the four steps as a plain list.
 */
export function NeemStory() {
  const { t } = useI18n();
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = track.current!, pin = stage.current!;
    const steps = [...pin.querySelectorAll<HTMLElement>("li")];
    const last = steps.length - 1;
    let now = -1, frame = 0, before = 0, moved = 0, seen = -1, down = true;
    let rest: number | null = null;
    const target = () => {
      const room = box.offsetHeight - pin.offsetHeight;
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      return room > 0 ? Math.min(1, Math.max(0, (top - box.getBoundingClientRect().top) / room)) * last : 0;
    };
    const draw = (time: number) => {
      const raw = target();
      if (raw !== seen) {
        // Scrolling again: stay on the step it settled on while the page catches up with it, otherwise follow
        if (rest !== null && (rest - raw) * (raw - seen) <= 0) rest = null;
        down = raw > seen;
        seen = raw;
        moved = time;
      } else if (time - moved > 220) rest ??= down ? Math.floor(raw + 0.75) : Math.ceil(raw - 0.75); // stopped: finish the change the way it was going, never rest halfway
      const goal = rest ?? raw;
      // Follow the scroll position softly, so a mouse wheel's jumps turn into one even movement
      const dt = before ? Math.min(50, time - before) : 16;
      before = time;
      now = now < 0 ? goal : now + (goal - now) * (1 - Math.exp(-dt / (rest === null ? 130 : 210)));
      const done = rest !== null && Math.abs(goal - now) < 0.001;
      if (done) now = goal;
      const step = Math.min(last, Math.floor(now));
      const at = step + ease((now - step - 0.25) / 0.5);
      steps.forEach((el, i) => el.style.setProperty("--d", (i - at).toFixed(4)));
      pin.style.setProperty("--fill", (at / last).toFixed(4));
      frame = done ? 0 : requestAnimationFrame(draw);
      if (done) before = 0;
    };
    const wake = () => { frame ||= requestAnimationFrame(draw); };
    wake();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => { removeEventListener("scroll", wake); removeEventListener("resize", wake); cancelAnimationFrame(frame); };
  }, []);

  // Reached with the keyboard: bring the last step, which holds the button, into view
  const showLast = () => {
    const box = track.current!, pin = stage.current!;
    if (box.offsetHeight > pin.offsetHeight && box.getBoundingClientRect().bottom > innerHeight + 2) box.scrollIntoView({ block: "end" });
  };

  return (
    <section className="neem" id="neem">
      <NeemDefs />
      <header className="wrap title"><span className="neem__word" aria-hidden>NEEM</span><h2>{t("The story of neem")}</h2><p>{t("From one small seed to your evening ritual.")}</p></header>
      <div className="neem__track" ref={track}>
        <div className="neem__stage" ref={stage}>
          <ol className="wrap">
            {CHAPTERS.map(([name, text], i) => (
              <li key={name} style={{ "--d": i, "--i": i } as React.CSSProperties}>
                <div className="arch"><NeemArt step={i} /></div>
                <div className="neem__text"><h3>{t(name)}</h3><p>{t(text)}</p>{i === 3 && <Link href="/products?category=hair-care" className="btn btn--gold" onFocus={showLast}>{t("Shop neem care")}</Link>}</div>
              </li>
            ))}
          </ol>
          <div className="neem__thread" aria-hidden>{CHAPTERS.map(([name]) => <i key={name} />)}</div>
        </div>
      </div>
    </section>
  );
}
