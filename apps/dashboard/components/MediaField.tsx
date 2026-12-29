"use client";

import { useState } from "react";

/** File picker with a preview. Checks the size before sending, so a file that is too big doesn't cost you the texts you typed. */
export function MediaField({ name, label, hint, kind, current }: { name: string; label: string; hint?: string; kind: "image" | "video"; current?: string | null }) {
  const [picked, setPicked] = useState<string>();
  const mb = kind === "video" ? 40 : 8;
  const src = picked ?? current;
  return (
    <div className="field media-field">
      <span>{label}</span>
      {src && (kind === "video" ? <video src={src} muted loop playsInline controls preload="metadata" /> : <img src={src} alt="" />)}
      <input
        type="file" name={name} aria-label={label} accept={kind === "video" ? "video/mp4,.mp4" : ".jpg,.jpeg,.png,.webp,.avif"}
        onChange={(e) => {
          const file = e.target.files?.[0];
          const big = !!file && file.size > mb * 1024 * 1024;
          e.target.setCustomValidity(big ? `This file is over ${mb} MB. Choose a smaller one.` : "");
          if (big) e.target.reportValidity();
          setPicked(file && !big ? URL.createObjectURL(file) : undefined);
        }}
      />
      {hint && <small className="muted">{hint}</small>}
      {current && !picked && <label className="check"><input type="checkbox" name={`${name}-remove`} /> Remove</label>}
    </div>
  );
}
