"use client";

import { useState, type FormEvent } from "react";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get("password");
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        window.location.href = "/admin";
        return;
      }
      setError(json.error || "Could not log in.");
    } catch {
      setError("Could not reach the server.");
    }
    setBusy(false);
  };

  return (
    <div className="login">
      <div className="win">
        <div className="win-bar" style={{ ["--accent" as string]: "var(--tang)" }}>
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="win-title">admin.login</span>
        </div>
        <form className="win-body" onSubmit={submit}>
          <h1 style={{ font: "800 28px var(--font-display)", marginBottom: 6 }}>Hi Dwisha</h1>
          <p className="hint" style={{ margin: "0 0 18px" }}>Enter your admin password to manage the site.</p>
          <div className="field">
            <label htmlFor="pw">Password</label>
            <input id="pw" name="password" type="password" required autoFocus autoComplete="current-password" />
          </div>
          <button className="btn primary" type="submit" disabled={busy}>{busy ? "Checking..." : "Log in"}</button>
          <p className="form-msg err" role="alert">{error}</p>
        </form>
      </div>
    </div>
  );
}
