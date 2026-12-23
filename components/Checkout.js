"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/data";
import { cartKg, deliveryFee, isGujranwala, minOrderError } from "@/lib/order.mjs";
import { useCart } from "./CartContext";
import { useProducts } from "./ProductsContext";

export default function Checkout() {
  const { lines, items, total, clear, setQty, loaded } = useCart();
  const products = useProducts();
  const router = useRouter();
  const [form, setForm] = useState({ name: "", phone: "", city: "", address: "", note: "" });
  const [pay, setPay] = useState("cod");
  const [methods, setMethods] = useState(null); // null = loading
  const [methodId, setMethodId] = useState("");
  const [txn, setTxn] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [cityFocus, setCityFocus] = useState(false); // wait until the city is fully typed

  useEffect(() => {
    fetch("/api/payment-methods")
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        setMethods(list);
        if (list[0]) setMethodId(list[0].id);
      })
      .catch(() => setMethods([]));
  }, []);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!form.name.trim() || !form.phone.trim() || !form.city.trim() || !form.address.trim()) {
      setError("Please fill in name, phone, city and address.");
      return;
    }
    const tooLight = minOrderError(form.city, cartKg(items, products));
    if (tooLight) {
      setError(tooLight);
      return;
    }
    if (pay === "online" && !txn.trim()) {
      setError("Transaction ID required");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          payment: pay === "online" ? { type: "online", methodId, transactionId: txn } : { type: "cod" },
          items,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 409 && Array.isArray(data.missing)) {
          const names = lines.filter((l) => data.missing.includes(l.product.id)).map((l) => l.product.short);
          data.missing.forEach((k) => setQty(k, 0));
          data.error = `Removed from your cart (no longer available): ${names.join(", ") || "some items"}. Please check your order and place it again.`;
        }
        setError(data.error || "Could not place the order. Please try again.");
        setBusy(false);
        return;
      }
      clear();
      router.push(`/order/${data.orderNo}`);
    } catch {
      setError("Network problem. Please check your internet and try again.");
      setBusy(false);
    }
  };

  if (loaded && lines.length === 0 && !busy) {
    return (
      <div className="co-empty">
        <i className="ti ti-shopping-bag" aria-hidden="true" />
        <p>Your cart is empty.</p>
        <a href="/shop" className="pg-btn pg-btn-green">Shop now</a>
      </div>
    );
  }

  const online = methods && methods.length > 0;
  const city = form.city.trim();
  const delivery = deliveryFee(city); // null = by distance, told on confirmation
  const byKm = delivery === null && !cityFocus;
  const grand = total + (delivery ?? 0);
  const minNote = cityFocus ? "" : minOrderError(city, cartKg(items, products));

  return (
    <form className="co" onSubmit={submit} noValidate>
      <div className="cf co-main">
        <h2>Delivery details</h2>
        <p>Hum order confirm karne ke liye aap ko call ya WhatsApp karenge.</p>
        <div className="cf-grid">
          <div>
            <label htmlFor="co-name">Full name</label>
            <input id="co-name" value={form.name} onChange={set("name")} autoComplete="name" required />
          </div>
          <div>
            <label htmlFor="co-phone">Mobile number</label>
            <input id="co-phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="03XX XXXXXXX" required />
          </div>
          <div>
            <label htmlFor="co-city">City</label>
            <input id="co-city" value={form.city} onChange={set("city")} onFocus={() => setCityFocus(true)} onBlur={() => setCityFocus(false)} autoComplete="address-level2" aria-describedby="co-city-note" required />
            <small id="co-city-note" className="co-hint"><b>Gujranwala:</b> order any quantity, delivery Rs.250.<br /><b>Any city outside Gujranwala:</b> minimum order 5 kg, delivery charges by distance (km).</small>
          </div>
          <div className="cf-full">
            <label htmlFor="co-address">Full address</label>
            <textarea id="co-address" value={form.address} onChange={set("address")} autoComplete="street-address" style={{ minHeight: 90 }} required />
          </div>
          <div className="cf-full">
            <label htmlFor="co-note">Note (optional)</label>
            <input id="co-note" value={form.note} onChange={set("note")} />
          </div>
        </div>

        <h2 style={{ marginTop: 30 }}>Payment</h2>
        <div className="co-pay" role="radiogroup" aria-label="Payment method">
          <label className={`co-opt${pay === "cod" ? " on" : ""}`}>
            <input type="radio" name="pay" checked={pay === "cod"} onChange={() => { setPay("cod"); setError(""); }} />
            <i className="ti ti-cash" aria-hidden="true" />
            <span><b>Cash on Delivery</b><small>Pay when your order arrives</small></span>
          </label>
          {online && (
            <label className={`co-opt${pay === "online" ? " on" : ""}`}>
              <input type="radio" name="pay" checked={pay === "online"} onChange={() => { setPay("online"); setError(""); }} />
              <i className="ti ti-device-mobile" aria-hidden="true" />
              <span><b>Online payment</b><small>{methods.map((m) => m.name).join(" / ")}</small></span>
            </label>
          )}
        </div>

        {pay === "online" && online && (
          <div className="co-online">
            <p>Neeche diye gaye kisi account mein <b>{formatPrice(grand)}</b> bhejein, phir transaction ID likhein.{byKm && " Delivery charges is mein shamil nahi, woh order confirm karte waqt bataye jayenge."}</p>
            <div className="co-accts">
              {methods.map((m) => (
                <label key={m.id} className={`co-acct${methodId === m.id ? " on" : ""}`}>
                  <input type="radio" name="acct" checked={methodId === m.id} onChange={() => setMethodId(m.id)} />
                  <b>{m.name}</b>
                  {m.accountTitle && <span>{m.accountTitle}</span>}
                  {m.accountNumber && <span className="co-num">{m.accountNumber}</span>}
                  {m.instructions && <small>{m.instructions}</small>}
                </label>
              ))}
            </div>
            <label htmlFor="co-txn">Transaction ID</label>
            <input id="co-txn" value={txn} onChange={(e) => { setTxn(e.target.value); setError(""); }} placeholder="e.g. 12345678901" />
          </div>
        )}
      </div>

      <aside className="cf co-sum">
        <h2>Your order</h2>
        <ul>
          {lines.map(({ product: p, qty }) => (
            <li key={p.id}>
              <span>{p.short} <small>{p.weight} × {qty}</small></span>
              <b>{formatPrice(p.price * qty)}</b>
            </li>
          ))}
        </ul>
        <div className="co-row"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
        <div className="co-row">
          <span>Delivery{isGujranwala(city) ? " (Gujranwala)" : ""}</span>
          <span>{delivery ? formatPrice(delivery) : byKm ? "By distance (km)" : "Enter your city"}</span>
        </div>
        <div className="co-row co-total"><span>Total</span><span>{formatPrice(grand)}{byKm && <small> + delivery</small>}</span></div>
        {byKm && <p className="co-hint">We will tell you the delivery charges when we confirm your order.</p>}
        {minNote && !error && <p className="cf-err">{minNote}</p>}
        {error && <p className="cf-err" role="alert">{error}</p>}
        <button className="pg-btn pg-btn-green co-btn" disabled={busy}>
          {busy ? "Placing order…" : pay === "cod" ? "Place order (Cash on Delivery)" : "Place order"}
        </button>
      </aside>
    </form>
  );
}
