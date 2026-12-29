"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { passwordLoginAction, sendOtpAction, verifyOtpAction, type AuthState } from "@/lib/actions/auth";
import { useI18n } from "./I18n";

export function LoginForm({ next }: { next: string }) {
  const { t } = useI18n();
  const [mode, setMode] = useState<"otp" | "password">("otp");
  const [otpState, sendOtp, sending] = useActionState<AuthState, FormData>(sendOtpAction, null);
  const [verifyState, verify, verifying] = useActionState<AuthState, FormData>(verifyOtpAction, null);
  const [pwState, pwLogin, loggingIn] = useActionState<AuthState, FormData>(passwordLoginAction, null);
  const sentTo = verifyState?.otpSentTo ?? otpState?.otpSentTo;
  const error = (s: AuthState) => s?.error && <p className="notice notice--error" role="alert">{t(s.error)}</p>;

  return (
    <div className="panel form auth">
      <div className="tabs">
        <button type="button" aria-pressed={mode === "otp"} onClick={() => setMode("otp")}>{t("One-time code")}</button>
        <button type="button" aria-pressed={mode === "password"} onClick={() => setMode("password")}>{t("Password")}</button>
      </div>
      {mode === "otp" && !sentTo && (
        <form action={sendOtp}>
          <p className="muted">{t("We'll send a 6-digit code. New here? This creates your account.")}</p>
          <label><span>{t("Email or mobile number")}</span><input name="identifier" required defaultValue={otpState?.identifier} autoComplete="username" dir="ltr" /></label>
          {error(otpState)}
          <button className="btn btn--gold btn--block" disabled={sending}>{sending ? t("Sending…") : t("Send code")}</button>
        </form>
      )}
      {mode === "otp" && sentTo && (
        <form action={verify}>
          <p className="muted">{t("Enter the code sent to {x}.", { x: sentTo })}</p>
          <input type="hidden" name="target" value={sentTo} />
          <input type="hidden" name="next" value={next} />
          <label><span>{t("6-digit code")}</span><input name="code" required inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="one-time-code" autoFocus dir="ltr" /></label>
          {error(verifyState?.error ? verifyState : otpState)}
          <button className="btn btn--gold btn--block" disabled={verifying}>{verifying ? t("Checking…") : t("Sign in")}</button>
          <button type="button" className="link" onClick={() => location.reload()}>{t("Use a different email or number")}</button>
        </form>
      )}
      {mode === "password" && (
        <form action={pwLogin}>
          <input type="hidden" name="next" value={next} />
          <label><span>{t("Email or mobile number")}</span><input name="identifier" required defaultValue={pwState?.identifier} autoComplete="username" dir="ltr" /></label>
          <label><span>{t("Password")}</span><input name="password" type="password" required autoComplete="current-password" dir="ltr" /></label>
          {error(pwState)}
          <button className="btn btn--gold btn--block" disabled={loggingIn}>{loggingIn ? t("Checking…") : t("Sign in")}</button>
        </form>
      )}
      <p>{t("New customer?")} <Link href={`/account/register?next=${encodeURIComponent(next)}`}>{t("Create account")}</Link></p>
    </div>
  );
}
