"use client";
import { useState, useRef, type FormEvent } from "react";
import { dentists } from "../clinic";
import s from "../willow.module.css";

async function request(path: string, body: object) {
  const result = await fetch("/api/auth/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return result.ok;
}
export function SignIn() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const alert = useRef<HTMLParagraphElement>(null);
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (await request("sign-in/email", data).catch(() => false)) {
      window.location.replace("/staff");
      return;
    }
    setBusy(false);
    setError(true);
    requestAnimationFrame(() => alert.current?.focus());
  }
  return (
    <form onSubmit={login} className={s.formStack}>
      <h2 className={s.legend}>Open a demo schedule</h2>
      {error && (
        <p className={s.formError} ref={alert} tabIndex={-1} role="alert">
          Check the demo account and local password.
        </p>
      )}
      <label>
        Staff email
        <select name="email" autoComplete="username">
          <option value="desk@example.com">
            Front desk · desk@example.com
          </option>
          {dentists.map((d) => (
            <option key={d.id} value={d.id + "@example.com"}>
              {d.name} · {d.id}@example.com
            </option>
          ))}
        </select>
      </label>
      <label>
        Demo password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </label>
      <p>Use the local password generated during setup.</p>
      <button className={s.btnPrimary} disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
export function SignOut() {
  const [error, setError] = useState(false);
  return (
    <>
      <button
        className={s.btnQuiet}
        onClick={async () => {
          if (await request("sign-out", {}).catch(() => false))
            window.location.replace("/staff/sign-in");
          else setError(true);
        }}
      >
        Sign out
      </button>
      {error && <p role="alert">Sign-out failed. Please try again.</p>}
    </>
  );
}
