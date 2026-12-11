"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, rs } from "@/components/admin/api";

export default function ProductsPage() {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/products").then(setList).catch((e) => setError(e.message));
  }, []);

  // quick on/off switches right on the card
  const toggle = async (p, key) => {
    setList((l) => l.map((x) => (x._id === p._id ? { ...x, [key]: !x[key] } : x)));
    try {
      await api(`/products/${p._id}`, { method: "PATCH", body: { [key]: !p[key] } });
    } catch (e) {
      setError(e.message);
      setList((l) => l.map((x) => (x._id === p._id ? { ...x, [key]: p[key] } : x)));
    }
  };

  return (
    <>
      <div className="ad-head">
        <div>
          <h1>Products</h1>
          <p className="ad-muted">Price ya details badalne ke liye product par click karein. Tabdeeli website par foran nazar aati hai.</p>
        </div>
        <Link href="/admin/products/new" className="ad-btn"><i className="ti ti-plus" /> Add product</Link>
      </div>
      {error && <p className="ad-err">{error}</p>}
      {!list ? (
        <div className="ad-card ad-loading">Loading products…</div>
      ) : list.length === 0 ? (
        <div className="ad-empty"><i className="ti ti-package" aria-hidden="true" /><p>No products yet.</p></div>
      ) : (
        <div className="ad-pgrid">
          {list.map((p) => (
            <article key={p._id} className={`ad-pcard${p.active ? "" : " off"}`}>
              <Link href={`/admin/products/${p._id}`} className="ad-pimg">
                <img src={p.img || "/img/jar-sm.png"} alt="" />
                {!p.inStock && <span className="ad-badge s-cancelled">Sold out</span>}
                {!p.active && <span className="ad-badge s-hidden">Hidden</span>}
              </Link>
              <div className="ad-pbody">
                <Link href={`/admin/products/${p._id}`} className="ad-pname">{p.short} <small>{[p.weight, ...(p.sizes || []).map((x) => x.label)].join(" · ")}</small></Link>
                <div className="ad-pprice">
                  {rs(p.price)} {p.oldPrice ? <s>{rs(p.oldPrice)}</s> : null}
                </div>
                <div className="ad-switches">
                  <label className="ad-switch">
                    <input type="checkbox" checked={!!p.inStock} onChange={() => toggle(p, "inStock")} />
                    <span /> In stock
                  </label>
                  <label className="ad-switch">
                    <input type="checkbox" checked={!!p.active} onChange={() => toggle(p, "active")} />
                    <span /> On website
                  </label>
                </div>
                <Link href={`/admin/products/${p._id}`} className="ad-btn ad-btn-ghost ad-btn-block"><i className="ti ti-edit" /> Edit</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
