"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {
    error: "",
  });
  return (
    <form action={action} className="adm-card adm-login">
      <label htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
      />
      <button type="submit" className="adm-button" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
      <p className="adm-error" role="status" aria-live="polite">
        {state.error}
      </p>
    </form>
  );
}
