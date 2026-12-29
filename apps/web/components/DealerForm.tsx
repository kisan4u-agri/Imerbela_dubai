"use client";

import { useState, useTransition } from "react";
import { applyDealerAction, type DealerState } from "@/lib/actions/dealer";
import { useI18n } from "./I18n";

export type DealerDefaults = Partial<Record<"storeName" | "contactName" | "businessType" | "tradeLicenseNo" | "trn" | "emirateCode" | "city" | "address" | "message", string | null>>;

const TYPES = ["Pharmacy", "Salon", "Shop or supermarket", "Distributor", "Other"];
const ACCEPT = ".pdf,.jpg,.jpeg,.png";

export function DealerForm({ emirates, defaults: d, hasLicence }: { emirates: { code: string; name: string }[]; defaults: DealerDefaults; hasLicence: boolean }) {
  const { t } = useI18n();
  const [state, setState] = useState<DealerState>(null);
  const [pending, start] = useTransition();
  return (
    <form className="panel form" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      // Checked here too: a body over the server limit would fail without a readable message
      if ([...f.values()].some((v) => v instanceof File && v.size > 5 * 1024 * 1024)) return setState({ error: "Attach a PDF, JPG or PNG up to 5 MB." });
      start(async () => setState(await applyDealerAction(null, f)));
    }}>
      <div className="row">
        <label><span>{t("Shop or company name")}</span><input name="storeName" required defaultValue={d.storeName ?? ""} autoComplete="organization" /></label>
        <label><span>{t("Contact person")}</span><input name="contactName" required defaultValue={d.contactName ?? ""} autoComplete="name" /></label>
      </div>
      <div className="row">
        <label><span>{t("Type of business")}</span><select name="businessType" defaultValue={d.businessType ?? TYPES[0]}>{TYPES.map((x) => <option key={x} value={x}>{t(x)}</option>)}</select></label>
        <label><span>{t("Emirate")}</span><select name="emirateCode" required defaultValue={d.emirateCode ?? ""}><option value="" disabled>{t("Select")}</option>{emirates.map((e) => <option key={e.code} value={e.code}>{e.name}</option>)}</select></label>
      </div>
      <div className="row">
        <label><span>{t("Area")}</span><input name="city" defaultValue={d.city ?? ""} /></label>
        <label><span>{t("Address")}</span><input name="address" required defaultValue={d.address ?? ""} autoComplete="street-address" /></label>
      </div>
      <div className="row">
        <label><span>{t("Trade licence number")}</span><input name="tradeLicenseNo" required defaultValue={d.tradeLicenseNo ?? ""} dir="ltr" /></label>
        <label><span>{t("TRN (optional, 15 digits)")}</span><input name="trn" inputMode="numeric" defaultValue={d.trn ?? ""} dir="ltr" /></label>
      </div>
      <label><span>{t("Trade licence (PDF or photo, up to 5 MB)")}</span><input name="tradeLicenseDoc" type="file" accept={ACCEPT} required={!hasLicence} /></label>
      <label><span>{t("VAT certificate (optional)")}</span><input name="trnDoc" type="file" accept={ACCEPT} /></label>
      <p className="muted small">{t("Only our team can open your documents.")}</p>
      <label><span>{t("Anything else we should know? (optional)")}</span><textarea name="message" rows={3} defaultValue={d.message ?? ""} /></label>
      {state && <p className="notice notice--error" role="alert">{t(state.error)}</p>}
      <button className="btn btn--gold btn--block" disabled={pending}>{pending ? t("Sending…") : t("Send application")}</button>
    </form>
  );
}
