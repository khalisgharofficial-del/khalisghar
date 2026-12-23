"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api, rs, when } from "@/components/admin/api";
import { STATUS_LABELS } from "@/lib/order.mjs";

const CARDS = [
  { id: "pending", icon: "ti-clock", hint: "Naye, confirm karne hain" },
  { id: "confirmed", icon: "ti-circle-check", hint: "Pack kar ke bhejne hain" },
  { id: "shipped", icon: "ti-truck-delivery", hint: "Raste mein" },
  { id: "delivered", icon: "ti-package", hint: "Pahunch gaye" },
  { id: "cancelled", icon: "ti-circle-x", hint: "Cancel" },
];

export default function OrdersPage() {
  const [tab, setTab] = useState("pending");
  const [data, setData] = useState(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setData((d) => (d ? { ...d, orders: null } : null));
    api(`/orders${tab === "all" ? "" : `?status=${tab}`}`)
      .then(setData)
      .catch((e) => setError(e.message));
  }, [tab]);

  const counts = data?.counts || {};
  const all = Object.values(counts).reduce((a, b) => a + b, 0);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!data?.orders || !t) return data?.orders;
    return data.orders.filter((o) =>
      `${o.orderNo} ${o.customer.name} ${o.customer.phone} ${o.customer.city}`.toLowerCase().includes(t)
    );
  }, [data, q]);

  return (
    <>
      <div className="ad-head">
        <div>
          <h1>Orders</h1>
          <p className="ad-muted">Kisi order par click kar ke status badlein ya customer ko WhatsApp karein.</p>
        </div>
      </div>

      <div className="ad-stats">
        {CARDS.map((c) => (
          <button key={c.id} className={`ad-stat st-${c.id}${tab === c.id ? " on" : ""}`} onClick={() => setTab(c.id)}>
            <i className={`ti ${c.icon}`} aria-hidden="true" />
            <b>{data ? counts[c.id] || 0 : "–"}</b>
            <span>{STATUS_LABELS[c.id]}</span>
            <small>{c.hint}</small>
          </button>
        ))}
      </div>

      <div className="ad-toolbar">
        <button className={`ad-chip${tab === "all" ? " on" : ""}`} onClick={() => setTab("all")}>All orders ({data ? all : "–"})</button>
        <label className="ad-search">
          <i className="ti ti-search" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, city or order no." />
        </label>
      </div>

      {error && <p className="ad-err">{error}</p>}
      {!list ? (
        <div className="ad-card ad-loading">Loading orders…</div>
      ) : list.length === 0 ? (
        <div className="ad-empty">
          <i className="ti ti-inbox" aria-hidden="true" />
          <p>{q ? "No order matches your search." : "No orders here yet."}</p>
        </div>
      ) : (
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr><th>Order</th><th>Customer</th><th>City</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {list.map((o) => (
                <tr key={o._id} onClick={() => (window.location.href = `/admin/orders/${o._id}`)}>
                  <td><Link href={`/admin/orders/${o._id}`} className="ad-strong">{o.orderNo}</Link><small>{when(o.createdAt)}</small></td>
                  <td>{o.customer.name}<small>+{o.customer.phone}</small></td>
                  <td>{o.customer.city}</td>
                  <td className="ad-strong">{rs(o.total)}{o.delivery === null && <small> + delivery</small>}</td>
                  <td>
                    {o.payment.type === "cod" ? "Cash on delivery" : o.payment.methodName}
                    {o.payment.type === "online" && (
                      <small className={o.payment.verified ? "ad-ok" : "ad-warn"}>{o.payment.verified ? "Verified" : "Check transaction ID"}</small>
                    )}
                  </td>
                  <td><span className={`ad-badge s-${o.status}`}>{STATUS_LABELS[o.status]}</span></td>
                  <td className="ad-go"><i className="ti ti-chevron-right" aria-hidden="true" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
