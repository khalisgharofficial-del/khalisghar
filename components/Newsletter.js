"use client";

import { useState } from "react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setNote("Enter a valid email address.");
      return;
    }
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "newsletter", email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not subscribe right now. Please try again.");
      setNote("Shukriya! You're on the list for new batches and offers.");
      setEmail("");
    } catch (err) {
      setNote(err.message);
    }
  };

  return (
    <section style={{ paddingBottom: 90 }}>
      <div className="container">
        <div className="newsletter">
          <div>
            <span className="script">The Khalis Ghar list</span>
            <h2>First word on every fresh batch</h2>
            <p className="lead" style={{ marginTop: 8 }}>One short note when a new batch is ready. Nothing else.</p>
          </div>
          <div>
            <form onSubmit={submit} noValidate>
              <input type="email" placeholder="Your email address" value={email} onChange={(e) => { setEmail(e.target.value); setNote(""); }} aria-label="Email address" />
              <button className="btn btn-green">Subscribe</button>
            </form>
            {note && <p className="form-note">{note}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
