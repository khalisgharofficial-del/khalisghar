"use client";

import { useEffect, useState } from "react";
import { api } from "@/components/admin/api";

const BLANK = { name: "", accountTitle: "", accountNumber: "", instructions: "", enabled: true, sort: 0 };

function MethodForm({ initial, onSave, onDelete, saveLabel }) {
  const [f, setF] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const set = (k) => (e) => {
    setF((s) => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
    setMsg("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSave(f);
      setMsg("Saved");
      if (!initial._id) setF(BLANK);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="ad-card ad-form" onSubmit={submit}>
      <div className="ad-fgrid">
        <div><label>Method name</label><input value={f.name} onChange={set("name")} placeholder="EasyPaisa, JazzCash, Meezan Bank…" required /></div>
        <div><label>Account title</label><input value={f.accountTitle} onChange={set("accountTitle")} /></div>
        <div><label>Account / mobile number</label><input value={f.accountNumber} onChange={set("accountNumber")} /></div>
        <div><label>Order (lower shows first)</label><input type="number" value={f.sort} onChange={set("sort")} /></div>
        <div className="ad-full"><label>Instructions for the customer</label><input value={f.instructions} onChange={set("instructions")} /></div>
        <label className="ad-switch ad-full" style={{ marginTop: 14 }}><input type="checkbox" checked={!!f.enabled} onChange={set("enabled")} /><span /> Show at checkout</label>
      </div>
      <div className="ad-row">
        <button className="ad-btn" disabled={busy}>{saveLabel}</button>
        {onDelete && <button type="button" className="ad-btn ad-btn-danger" onClick={onDelete}>Delete</button>}
      </div>
      {msg && <p className="ad-ok">{msg}</p>}
      {error && <p className="ad-err">{error}</p>}
    </form>
  );
}

export default function PaymentsPage() {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");

  const load = () => api("/payment-methods").then(setList).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const strip = ({ _id, __v, createdAt, updatedAt, ...rest }) => rest;

  return (
    <>
      <div className="ad-head">
        <div>
          <h1>Payment accounts</h1>
          <p className="ad-muted">Customers who choose &quot;Online payment&quot; at checkout see these accounts and enter their transaction ID. Cash on Delivery is always available.</p>
        </div>
      </div>
      {error && <p className="ad-err">{error}</p>}
      {!list ? (
        <p className="ad-muted">Loading…</p>
      ) : (
        <div className="ad-stack">
          {list.map((m) => (
            <MethodForm
              key={m._id}
              initial={m}
              saveLabel="Save"
              onSave={async (f) => { await api(`/payment-methods/${m._id}`, { method: "PATCH", body: strip(f) }); }}
              onDelete={async () => {
                if (!confirm(`Delete ${m.name}?`)) return;
                await api(`/payment-methods/${m._id}`, { method: "DELETE" }).catch((e) => setError(e.message));
                load();
              }}
            />
          ))}
          <h2 className="ad-sub">Add a new account</h2>
          <MethodForm
            initial={BLANK}
            saveLabel="Add account"
            onSave={async (f) => { await api("/payment-methods", { method: "POST", body: f }); load(); }}
          />
        </div>
      )}
    </>
  );
}
