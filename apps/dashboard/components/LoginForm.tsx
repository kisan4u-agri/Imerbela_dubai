"use client";

import { useActionState } from "react";
import { loginAction } from "@/lib/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="login-card">
      <div className="brand brand--dark"><img src="/imerbela-logo.webp" alt="Imerbela" /> <small>admin</small></div>
      <label className="field"><span>Email</span><input name="email" type="email" required autoFocus /></label>
      <label className="field"><span>Password</span><input name="password" type="password" required /></label>
      {state?.error && <p className="flash flash--error">{state.error}</p>}
      <button className="btn btn--block" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
