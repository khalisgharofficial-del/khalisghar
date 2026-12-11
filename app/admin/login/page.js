"use client";

import { useState } from "react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok) {
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.href = next && next.startsWith("/admin") ? next : "/admin/orders";
      return;
    }
    setError(res ? data.error || "Could not log in" : "No internet connection. Try again.");
    setBusy(false);
  };

  return (
    <div className="lg">
      <aside className="lg-photo">
        <img src="/img/photo-scene.jpg" alt="" />
        <div className="lg-photo-text">
          <p>Khalis Ghar</p>
          <span>Pure honey, pink salt, mustard oil and desi ghee.</span>
        </div>
      </aside>

      <main className="lg-side">
        <form className="lg-form" onSubmit={submit}>
          <img src="/logo-full.png" alt="Khalis Ghar" className="lg-logo" />
          <h1>Welcome back</h1>
          <p className="lg-sub">Orders, products aur messages dekhne ke liye login karein.</p>

          <label htmlFor="pw">Password</label>
          <div className={`lg-field${error ? " bad" : ""}`}>
            <input
              id="pw"
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              autoFocus
              autoComplete="current-password"
              placeholder="Enter admin password"
            />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
              <i className={`ti ${show ? "ti-eye-off" : "ti-eye"}`} aria-hidden="true" />
            </button>
          </div>
          {error && <p className="lg-err" role="alert">{error}</p>}

          <button className="lg-btn" disabled={busy || !password}>
            {busy ? "Logging in…" : "Log in"}
          </button>

          <a href="/" className="lg-back"><i className="ti ti-arrow-left" aria-hidden="true" /> Back to website</a>
        </form>
      </main>
    </div>
  );
}
