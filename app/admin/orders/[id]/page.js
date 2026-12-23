"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { api, rs, when } from "@/components/admin/api";
import { STATUS_LABELS, waReplyLink } from "@/lib/order.mjs";

export default function OrderDetail({ params }) {
  const { id } = use(params);
  const [o, setO] = useState(null);
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = (order) => {
    setO(order);
    setStatus(order.status);
    setNote(order.adminNote || "");
  };

  useEffect(() => {
    api(`/orders/${id}`).then(load).catch((e) => setError(e.message));
  }, [id]);

  const save = async (body, done = "Saved") => {
    setBusy(true);
    setError("");
    setMsg("");
    try {
      load(await api(`/orders/${id}`, { method: "PATCH", body }));
      setMsg(done);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!confirm(`Delete order ${o.orderNo}? This cannot be undone.`)) return;
    try {
      await api(`/orders/${id}`, { method: "DELETE" });
      window.location.href = "/admin/orders";
    } catch (e) {
      setError(e.message);
    }
  };

  if (error && !o) return <p className="ad-err">{error}</p>;
  if (!o) return <p className="ad-muted">Loading…</p>;

  // the reply text follows the status chosen in the dropdown, saved or not
  const reply = waReplyLink({ ...o, status });

  return (
    <>
      <div className="ad-head">
        <div>
          <Link href="/admin/orders" className="ad-back"><i className="ti ti-arrow-left" /> Orders</Link>
          <h1>{o.orderNo} <span className={`ad-badge s-${o.status}`}>{STATUS_LABELS[o.status]}</span></h1>
          <p className="ad-muted">Placed {when(o.createdAt)}</p>
        </div>
        <a className="ad-btn ad-btn-wa" href={reply} target="_blank" rel="noreferrer"><i className="ti ti-brand-whatsapp" /> Reply on WhatsApp</a>
      </div>

      <div className="ad-grid">
        <section className="ad-card">
          <h2>Items</h2>
          <ul className="ad-items">
            {o.items.map((i) => (
              <li key={i.slug}><span>{i.name} <small>{i.weight} × {i.qty} @ {rs(i.price)}</small></span><b>{rs(i.price * i.qty)}</b></li>
            ))}
          </ul>
          <div className="ad-sumrow"><span>Delivery</span><span>{o.delivery === null ? "By distance (km), tell customer" : o.delivery ? rs(o.delivery) : "Free"}</span></div>
          <div className="ad-sumrow ad-strong"><span>Total</span><span>{rs(o.total)}{o.delivery === null && " + delivery"}</span></div>
        </section>

        <section className="ad-card">
          <h2>Customer</h2>
          <dl className="ad-dl">
            <dt>Name</dt><dd>{o.customer.name}</dd>
            <dt>Phone</dt><dd><a href={`tel:+${o.customer.phone}`}>+{o.customer.phone}</a></dd>
            <dt>City</dt><dd>{o.customer.city}</dd>
            <dt>Address</dt><dd>{o.customer.address}</dd>
            {o.customer.note && (<><dt>Note</dt><dd>{o.customer.note}</dd></>)}
          </dl>
        </section>

        <section className="ad-card">
          <h2>Payment</h2>
          {o.payment.type === "cod" ? (
            <p>Cash on Delivery</p>
          ) : (
            <>
              <dl className="ad-dl">
                <dt>Method</dt><dd>{o.payment.methodName}</dd>
                <dt>Transaction ID</dt><dd className="ad-strong">{o.payment.transactionId}</dd>
                <dt>Status</dt><dd className={o.payment.verified ? "ad-ok" : "ad-warn"}>{o.payment.verified ? "Verified" : "Not verified yet"}</dd>
              </dl>
              <button className="ad-btn ad-btn-ghost" disabled={busy} onClick={() => save({ verified: !o.payment.verified }, o.payment.verified ? "Marked not verified" : "Payment verified")}>
                {o.payment.verified ? "Mark as not verified" : "Mark payment verified"}
              </button>
            </>
          )}
        </section>

        <section className="ad-card">
          <h2>Update order</h2>
          <label htmlFor="st">Status</label>
          <select id="st" value={status} onChange={(e) => setStatus(e.target.value)}>
            {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <label htmlFor="nt">Private note (only admin sees this)</label>
          <textarea id="nt" value={note} onChange={(e) => setNote(e.target.value)} rows={3} />
          <div className="ad-row">
            <button className="ad-btn" disabled={busy} onClick={() => save({ status, adminNote: note })}>Save</button>
            <button className="ad-btn ad-btn-danger" onClick={remove}>Delete order</button>
          </div>
          {msg && <p className="ad-ok">{msg}</p>}
          {error && <p className="ad-err">{error}</p>}
        </section>
      </div>
    </>
  );
}
