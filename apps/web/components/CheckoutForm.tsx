"use client";

import { useState, useTransition } from "react";
import { placeOrderAction, type CheckoutState } from "@/lib/actions/checkout";
import { useI18n } from "./I18n";

type Address = { name: string | null; line1: string; line2: string | null; area: string; emirateCode: string };
type Props = {
  emirates: { code: string; name: string }[];
  defaults: { email: string; phone: string; address: Partial<Address> };
  loggedIn: boolean;
  methods: ("COD" | "BANK_TRANSFER")[];
};

const METHOD = {
  COD: ["Cash on Delivery", "Pay when your order arrives"],
  BANK_TRANSFER: ["Bank transfer", "We pack your order once the transfer arrives"],
} as const;

export function CheckoutForm({ emirates, defaults, loggedIn, methods }: Props) {
  const { t } = useI18n();
  const [state, setState] = useState<CheckoutState>(null);
  const [pending, start] = useTransition();
  const a = defaults.address;
  // onSubmit instead of action={}: React clears the fields after a form action, which would lose the address on an error
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        start(async () => setState(await placeOrderAction(null, data)));
      }}
    >
      <h2>{t("Contact")}</h2>
      <div className="row">
        <label><span>{t("Email")}</span><input name="email" type="email" required defaultValue={defaults.email} autoComplete="email" dir="ltr" /></label>
        <label><span>{t("Mobile number")}</span><input name="phone" type="tel" required defaultValue={defaults.phone} autoComplete="tel" placeholder="050 123 4567" dir="ltr" /></label>
      </div>
      <h2>{t("Delivery address")}</h2>
      <label><span>{t("Full name")}</span><input name="name" required defaultValue={a.name ?? ""} autoComplete="name" /></label>
      <label><span>{t("Building, street")}</span><input name="line1" required defaultValue={a.line1} autoComplete="address-line1" /></label>
      <label><span>{t("Flat, landmark (optional)")}</span><input name="line2" defaultValue={a.line2 ?? ""} autoComplete="address-line2" /></label>
      <div className="row">
        <label><span>{t("Area")}</span><input name="area" required defaultValue={a.area} autoComplete="address-level2" /></label>
        <label><span>{t("Emirate")}</span>
          <select name="emirateCode" required defaultValue={a.emirateCode ?? ""}>
            <option value="" disabled>{t("Select")}</option>
            {emirates.map((e) => <option key={e.code} value={e.code}>{e.name}</option>)}
          </select>
        </label>
      </div>
      {loggedIn && <label className="check"><input type="checkbox" name="saveAddress" defaultChecked /> {t("Save this address for next time")}</label>}
      <h2>{t("Payment")}</h2>
      <div className="pay">
        {methods.map((m, i) => (
          <label key={m}><input type="radio" name="paymentMethod" value={m} defaultChecked={i === 0} /><span><b>{t(METHOD[m][0])}</b>{t(METHOD[m][1])}</span></label>
        ))}
        {!methods.length && <p className="error">{t("No payment method is available right now.")}</p>}
      </div>
      <label><span>{t("Order note (optional)")}</span><textarea name="note" rows={2} /></label>
      {state && <p className="notice notice--error" role="alert">{t(state.error)}</p>}
      <button className="btn btn--gold btn--block" disabled={pending || !methods.length}>{pending ? t("Placing order…") : t("Place order")}</button>
    </form>
  );
}
