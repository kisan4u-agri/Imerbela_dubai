"use client";

import { useEffect, useRef, useState } from "react";
import { Link, useI18n } from "./I18n";
import { PlayIcon, SoundIcon } from "./Icons";

type Props = { video: string; videoMobile: string; poster: string; posterMobile: string; eyebrow: string; title: string; text: string; button: string; href: string };

/** Full-width looping video with the text on top. Loads only the file that fits the screen, and stays still for people who asked for less motion. */
export function HeroVideo({ video, videoMobile, poster, posterMobile, eyebrow, title, text, button, href }: Props) {
  const { t } = useI18n();
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [src, setSrc] = useState<string>();
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [hasSound, setHasSound] = useState(false);

  useEffect(() => {
    const phone = matchMedia("(max-width: 859.98px)");
    const choose = () => setSrc((phone.matches && videoMobile) || video || videoMobile);
    choose();
    phone.addEventListener("change", choose);
    return () => phone.removeEventListener("change", choose);
  }, [video, videoMobile]);

  useEffect(() => {
    const v = ref.current;
    if (!v || !src) return;
    v.muted = true;
    v.load();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Plays only while on screen, so the rest of the page scrolls freely. A pause by hand is kept.
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (!stopped.current) v.play().catch(() => {});
    });
    seen.observe(v);
    return () => seen.disconnect();
  }, [src]);

  function toggle() {
    const v = ref.current!;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }
  // Browsers have no standard way to ask whether a file has sound, so check what has been decoded
  const checkSound = () => {
    const v = ref.current as (HTMLVideoElement & { webkitAudioDecodedByteCount?: number; mozHasAudio?: boolean; audioTracks?: { length: number } }) | null;
    if (v) setHasSound(!!v.webkitAudioDecodedByteCount || !!v.mozHasAudio || !!v.audioTracks?.length);
  };

  return (
    <section className="hero">
      <picture>
        {posterMobile && <source media="(max-width: 859.98px)" srcSet={posterMobile} />}
        {poster && <img src={poster} alt="" fetchPriority="high" />}
      </picture>
      <video ref={ref} src={src} muted={muted} loop playsInline preload="metadata" aria-hidden onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onTimeUpdate={hasSound ? undefined : checkSound} />
      <div className="hero__text">
        {eyebrow && <p>{eyebrow}</p>}
        <h1>{title}</h1>
        {text && <p className="hero__sub">{text}</p>}
        {button && <Link href={href || "/products"} className="btn btn--gold">{button}</Link>}
      </div>
      <div className="hero__controls">
        <button type="button" aria-label={t(playing ? "Pause video" : "Play video")} onClick={toggle}><PlayIcon size={20} playing={playing} /></button>
        {hasSound && <button type="button" aria-label={t(muted ? "Turn sound on" : "Turn sound off")} onClick={() => setMuted(!muted)}><SoundIcon size={20} on={!muted} /></button>}
      </div>
    </section>
  );
}
