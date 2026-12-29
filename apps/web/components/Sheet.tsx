"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useI18n } from "./I18n";
import { CloseIcon } from "./Icons";

/** A header button that opens a panel: the menu from the side, search from the top. Closes itself after navigation. */
export function Sheet({ icon, label, kind, children }: { icon: React.ReactNode; label: string; kind: "menu" | "search"; children: React.ReactNode }) {
  const { t } = useI18n();
  const box = useRef<HTMLDialogElement>(null);
  const here = `${usePathname()}?${useSearchParams()}`;
  useEffect(() => box.current?.close(), [here]);
  return (
    <>
      <button type="button" className="iconbtn" aria-label={label} onClick={() => box.current?.showModal()}>{icon}</button>
      <dialog ref={box} className={`sheet-panel sheet-panel--${kind}`} aria-label={label} onClick={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).closest("a")) box.current?.close(); }}>
        <div>
          <button type="button" className="iconbtn sheet-panel__close" aria-label={t("Close")} onClick={() => box.current?.close()}><CloseIcon /></button>
          {children}
        </div>
      </dialog>
    </>
  );
}
