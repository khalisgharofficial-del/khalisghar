"use client";

import { useState } from "react";
import { site } from "@/lib/data";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setError("");
    setSent(false);
  };

  const waLink = () => {
    const text = `Name: ${form.name}\nPhone: ${form.phone}\nEmail: ${form.email}\n\n${form.message}`;
    return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  // Saves the message for the admin portal; WhatsApp stays available as a second way.
  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      setError("Enter your name and a message.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "contact", ...form }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not send right now.");
      setSent(true);
      setForm({ name: "", phone: "", email: "", message: "" });
    } catch (err) {
      setError(`${err.message} You can also send it on WhatsApp.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="cf" onSubmit={submit} noValidate>
      <h2>Send us a message</h2>
      <p>Order, sawal ya feedback, humein message karein.</p>
      <div className="cf-grid">
        <div>
          <label htmlFor="c-name">Name</label>
          <input id="c-name" value={form.name} onChange={set("name")} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="c-phone">Phone number</label>
          <input id="c-phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" />
        </div>
        <div className="cf-full">
          <label htmlFor="c-email">Email address</label>
          <input id="c-email" type="email" value={form.email} onChange={set("email")} autoComplete="email" />
        </div>
        <div className="cf-full">
          <label htmlFor="c-msg">Message</label>
          <textarea id="c-msg" value={form.message} onChange={set("message")} />
        </div>
      </div>
      {error && <p className="cf-err" role="alert">{error}</p>}
      {sent && <p className="cf-ok" role="status"><i className="ti ti-circle-check" aria-hidden="true" /> Shukriya! Message mil gaya, hum jald jawab denge.</p>}
      <div className="cf-foot">
        <a href={waLink()} target="_blank" rel="noreferrer"><small><i className="ti ti-brand-whatsapp" aria-hidden="true" /> Or send it on WhatsApp</small></a>
        <button className="pg-btn pg-btn-green" disabled={busy}>{busy ? "Sending…" : "Send message"} <i className="ti ti-send" aria-hidden="true" /></button>
      </div>
    </form>
  );
}
