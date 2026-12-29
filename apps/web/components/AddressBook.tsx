"use client";

import { useState, useTransition } from "react";
import { addressAction, saveAddressAction, type SaveState } from "@/lib/actions/account";
import { useI18n } from "./I18n";

type Address = { id: number; name: string | null; line1: string; line2: string | null; area: string; emirateCode: string; phone: string | null; isDefault: boolean };
type Emirates = { code: string; name: string }[];

function AddressForm({ address: a, emirates, name, onDone }: { address?: Address; emirates: Emirates; name?: string; onDone: () => void }) {
  const { t } = useI18n();
  const [state, setState] = useState<SaveState>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="acard form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        start(async () => { const r = await saveAddressAction(f); if (r?.ok) onDone(); else setState(r); });
      }}
    >
      <h2>{t(a ? "Edit address" : "New address")}</h2>
      <input type="hidden" name="id" value={a?.id ?? 0} />
      <div className="row">
        <label><span>{t("Full name")}</span><input name="name" required defaultValue={a?.name ?? name} autoComplete="name" /></label>
        <label><span>{t("Mobile number")}</span><input name="phone" type="tel" required defaultValue={a?.phone ?? ""} autoComplete="tel" placeholder="050 123 4567" dir="ltr" /></label>
      </div>
      <label><span>{t("Building, street")}</span><input name="line1" required defaultValue={a?.line1} autoComplete="address-line1" /></label>
      <label><span>{t("Flat, landmark (optional)")}</span><input name="line2" defaultValue={a?.line2 ?? ""} autoComplete="address-line2" /></label>
      <div className="row">
        <label><span>{t("Area")}</span><input name="area" required defaultValue={a?.area} autoComplete="address-level2" /></label>
        <label><span>{t("Emirate")}</span><select name="emirateCode" required defaultValue={a?.emirateCode ?? ""}><option value="" disabled>{t("Select")}</option>{emirates.map((e) => <option key={e.code} value={e.code}>{e.name}</option>)}</select></label>
      </div>
      {state && <p className="notice notice--error" role="alert">{t(state.message)}</p>}
      <div className="acts"><button className="btn btn--gold" disabled={pending}>{t("Save")}</button><button type="button" className="btn btn--line" onClick={onDone}>{t("Cancel")}</button></div>
    </form>
  );
}

export function AddressBook({ addresses, emirates, name }: { addresses: Address[]; emirates: Emirates; name: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(null);
  const [removing, setRemoving] = useState<number | null>(null);
  const [pending, start] = useTransition();
  const close = () => setOpen(null);
  return (
    <div className="book">
      {!addresses.length && open !== 0 && <p className="muted">{t("No saved addresses yet.")}</p>}
      {addresses.map((a) => open === a.id ? <AddressForm key={a.id} address={a} emirates={emirates} onDone={close} /> : (
        <article key={a.id} className="acard">
          {a.isDefault && <span className="chip">{t("Default")}</span>}
          <address>{[a.name, a.line1, a.line2, a.area, emirates.find((e) => e.code === a.emirateCode)?.name].filter(Boolean).map((l, i) => <span key={i}>{l}</span>)}<span dir="ltr">{a.phone}</span></address>
          <div className="acts">
            {removing === a.id ? (
              <>
                <button type="button" className="btn" disabled={pending} onClick={() => start(async () => { await addressAction(a.id, "delete"); setRemoving(null); })}>{t("Delete address")}</button>
                <button type="button" className="link" onClick={() => setRemoving(null)}>{t("Keep it")}</button>
              </>
            ) : (
              <>
                <button type="button" className="link" onClick={() => setOpen(a.id)}>{t("Edit")}</button>
                {!a.isDefault && <button type="button" className="link" disabled={pending} onClick={() => start(() => addressAction(a.id, "default"))}>{t("Make default")}</button>}
                <button type="button" className="link" onClick={() => setRemoving(a.id)}>{t("Delete")}</button>
              </>
            )}
          </div>
        </article>
      ))}
      {open === 0 ? <AddressForm emirates={emirates} name={name} onDone={close} /> : <button type="button" className="btn btn--gold" onClick={() => setOpen(0)}>{t("Add address")}</button>}
    </div>
  );
}
