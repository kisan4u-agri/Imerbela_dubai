"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { registerAction, type AuthState } from "@/lib/actions/auth";
import { useI18n } from "./I18n";

export function RegisterForm({ next }: { next: string }) {
  const { t } = useI18n();
  const [state, setState] = useState<AuthState>(null);
  const [pending, start] = useTransition();
  return (
    <form className="panel form auth" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); start(async () => setState(await registerAction(null, f))); }}>
      <input type="hidden" name="next" value={next} />
      <div className="row">
        <label><span>{t("First name")}</span><input name="firstName" autoComplete="given-name" /></label>
        <label><span>{t("Last name")}</span><input name="lastName" autoComplete="family-name" /></label>
      </div>
      <label><span>{t("Email")}</span><input name="email" type="email" required autoComplete="email" dir="ltr" /></label>
      <label><span>{t("Mobile number (optional)")}</span><input name="phone" type="tel" autoComplete="tel" placeholder="050 123 4567" dir="ltr" /></label>
      <label><span>{t("Password (at least 8 characters)")}</span><input name="password" type="password" required minLength={8} autoComplete="new-password" dir="ltr" /></label>
      {state?.error && <p className="notice notice--error" role="alert">{t(state.error)}</p>}
      <button className="btn btn--gold btn--block" disabled={pending}>{pending ? t("Checking…") : t("Create account")}</button>
      <p>{t("Already have an account?")} <Link href={`/account/login?next=${encodeURIComponent(next)}`}>{t("Sign in")}</Link></p>
    </form>
  );
}
