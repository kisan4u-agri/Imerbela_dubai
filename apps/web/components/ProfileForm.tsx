"use client";

import { useState, useTransition } from "react";
import { saveProfileAction, type SaveState } from "@/lib/actions/account";
import { useI18n } from "./I18n";

export function ProfileForm({ firstName, lastName }: { firstName: string; lastName: string }) {
  const { t } = useI18n();
  const [state, setState] = useState<SaveState>(null);
  const [pending, start] = useTransition();
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); start(async () => setState(await saveProfileAction(f))); }}>
      <div className="row">
        <label><span>{t("First name")}</span><input name="firstName" required defaultValue={firstName} autoComplete="given-name" /></label>
        <label><span>{t("Last name")}</span><input name="lastName" defaultValue={lastName} autoComplete="family-name" /></label>
      </div>
      {state && <p role="status" className={state.ok ? "notice" : "notice notice--error"}>{t(state.message)}</p>}
      <button className="btn btn--gold" disabled={pending}>{t("Save")}</button>
    </form>
  );
}
