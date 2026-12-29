"use client";

import { useState, useTransition } from "react";
import { enquiryAction, type EnquiryState } from "@/lib/actions/enquiry";
import { useI18n } from "./I18n";

export function EnquiryForm() {
  const { t } = useI18n();
  const [state, setState] = useState<EnquiryState>(null);
  const [pending, start] = useTransition();
  if (state?.ok) return <p className="notice" role="status">{t("Thank you. We have your message.")}</p>;
  return (
    <form className="panel form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); start(async () => setState(await enquiryAction(null, f))); }}>
      <label><span>{t("Name")}</span><input name="name" required autoComplete="name" /></label>
      <div className="row">
        <label><span>{t("Email")}</span><input name="email" type="email" autoComplete="email" dir="ltr" /></label>
        <label><span>{t("Mobile number")}</span><input name="phone" type="tel" autoComplete="tel" dir="ltr" /></label>
      </div>
      <label><span>{t("Message")}</span><textarea name="message" rows={5} required /></label>
      {state?.error && <p className="notice notice--error" role="alert">{t(state.error)}</p>}
      <button className="btn btn--gold" disabled={pending}>{pending ? t("Sending…") : t("Send message")}</button>
    </form>
  );
}
