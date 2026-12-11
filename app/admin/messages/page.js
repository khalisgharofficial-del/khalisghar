"use client";

import { useEffect, useState } from "react";
import { api, when } from "@/components/admin/api";
import { normalizePhone } from "@/lib/order.mjs";

export default function MessagesPage() {
  const [type, setType] = useState("contact");
  const [list, setList] = useState(null);
  const [error, setError] = useState("");

  const load = () => api(`/messages?type=${type}`).then(setList).catch((e) => setError(e.message));
  useEffect(() => {
    setList(null);
    load();
  }, [type]); // eslint-disable-line react-hooks/exhaustive-deps

  const markRead = async (m) => {
    await api(`/messages/${m._id}`, { method: "PATCH", body: { read: !m.read } }).catch((e) => setError(e.message));
    load();
  };
  const remove = async (m) => {
    if (!confirm("Delete this?")) return;
    await api(`/messages/${m._id}`, { method: "DELETE" }).catch((e) => setError(e.message));
    load();
  };

  return (
    <>
      <div className="ad-head"><h1>Messages</h1></div>
      <div className="ad-tabs">
        <button className={type === "contact" ? "on" : ""} onClick={() => setType("contact")}>Contact form</button>
        <button className={type === "newsletter" ? "on" : ""} onClick={() => setType("newsletter")}>Newsletter emails</button>
      </div>
      {error && <p className="ad-err">{error}</p>}
      {!list ? (
        <p className="ad-muted">Loading…</p>
      ) : list.length === 0 ? (
        <p className="ad-empty">Nothing here yet.</p>
      ) : type === "newsletter" ? (
        <div className="ad-card">
          <p className="ad-muted ad-small">{list.length} subscribers. Copy all:</p>
          <textarea readOnly rows={3} value={list.map((m) => m.email).join(", ")} onFocus={(e) => e.target.select()} />
          <ul className="ad-items">
            {list.map((m) => (
              <li key={m._id}><span>{m.email} <small>{when(m.createdAt)}</small></span><button className="ad-icon" onClick={() => remove(m)} aria-label="Delete"><i className="ti ti-trash" /></button></li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="ad-stack">
          {list.map((m) => {
            const phone = normalizePhone(m.phone);
            return (
              <article key={m._id} className={`ad-card ad-msg${m.read ? " read" : ""}`}>
                <header>
                  <b>{m.name}</b>
                  <small>{when(m.createdAt)}</small>
                  {!m.read && <span className="ad-badge s-pending">New</span>}
                </header>
                <p>{m.message}</p>
                <div className="ad-row">
                  {phone && <a className="ad-btn ad-btn-wa" href={`https://wa.me/${phone}?text=${encodeURIComponent(`Assalam o Alaikum ${m.name}! Khalis Ghar se, aap ke message ka shukriya.`)}`} target="_blank" rel="noreferrer"><i className="ti ti-brand-whatsapp" /> WhatsApp</a>}
                  {m.email && <a className="ad-btn ad-btn-ghost" href={`mailto:${m.email}?subject=${encodeURIComponent("Khalis Ghar")}`}><i className="ti ti-mail" /> {m.email}</a>}
                  {m.phone && !phone && <span className="ad-muted">{m.phone}</span>}
                  <button className="ad-btn ad-btn-ghost" onClick={() => markRead(m)}>{m.read ? "Mark unread" : "Mark read"}</button>
                  <button className="ad-btn ad-btn-danger" onClick={() => remove(m)}>Delete</button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
